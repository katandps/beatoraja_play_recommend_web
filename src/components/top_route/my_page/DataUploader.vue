<script setup lang="ts">
import { useLoginStore } from "@/store/session"
import { computed, ref } from "vue"
import Api from "../../../api"

const loginStore = useLoginStore()

const score_db = ref()
const score_log_db = ref()
const song_data_db = ref()
const is_play_data_uploaded = ref()
const song_data_message = ref()
const play_data_loading = ref(false)
const song_data_loading = ref(false)
const play_data_uploading = ref(false)
const song_data_uploading = ref(false)

// --- computed ---
const ready_upload_play_data = computed(() =>
  !play_data_loading.value && !play_data_uploading.value && !!score_db.value && !!score_log_db.value
)
const ready_upload_song_data = computed(() => {
  return !song_data_loading.value && !song_data_uploading.value && !!song_data_db.value
})
const user_id = computed(() => {
  if (!loginStore.userInfo) {
    return 1
  }
  return loginStore.userInfo.user_id
})

// --- methods ---
const readFile = (file: File): Promise<ArrayBuffer | null> =>
  new Promise((resolve) => {
    const reader = new FileReader()
    reader.onload = (e: ProgressEvent<FileReader>) => {
      const result = e.target?.result
      resolve(result instanceof ArrayBuffer ? result : null)
    }
    reader.onerror = (e: ProgressEvent<FileReader>) => {
      console.error('error with read file', e)
      resolve(null)
    }
    reader.readAsArrayBuffer(file)
  })

const onPlayDataUploaded = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const files = input.files ? Array.from(input.files) : []
  if (files.length === 0) return
  const score = files.find((f) => f.name === "score.db")
  const scoreLog = files.find((f) => f.name === "scorelog.db")
  if (score) score_db.value = null
  if (scoreLog) score_log_db.value = null
  is_play_data_uploaded.value = false
  play_data_loading.value = true
  try {
    const [scoreBuf, logBuf] = await Promise.all([
      score ? readFile(score) : null,
      scoreLog ? readFile(scoreLog) : null,
    ])
    if (score) score_db.value = scoreBuf
    if (scoreLog) score_log_db.value = logBuf
  } finally {
    play_data_loading.value = false
  }
}
const onSongDataUploaded = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const files = input.files ? Array.from(input.files) : []
  if (files.length === 0) return
  song_data_db.value = null
  song_data_message.value = ""
  song_data_loading.value = true
  try {
    const song = files.find((f) => f.name === "songdata.db")
    song_data_db.value = song ? await readFile(song) : null
  } finally {
    song_data_loading.value = false
  }
}
const uploadPlayData = async () => {
  play_data_uploading.value = true
  try {
    await Api.upload_play_data(
      loginStore.accessToken,
      score_db.value,
      score_log_db.value
    )
    score_db.value = null
    score_log_db.value = null
    is_play_data_uploaded.value = true
  } finally {
    play_data_uploading.value = false
  }
}
const uploadSongData = async () => {
  song_data_message.value = ""
  song_data_uploading.value = true
  try {
    await Api.upload_song_data(
      loginStore.accessToken,
      song_data_db.value
    )
    song_data_db.value = null
    song_data_message.value = "OK"
  } finally {
    song_data_uploading.value = false
  }
}

</script>

<template>
  <div id="data-uploader">
    <h2 id="uploader-title" class="uploader-title">各種データアップロード</h2>
    <div>
      score.db と scorelog.db をアップロードするとスコア情報が更新されます。<br />
      ファイルは<em>beatoraja/player/player*</em>にあります。
      <form>
        <label for="play_data" class="btn btn-primary">
          <font-awesome-icon :icon="['fas', 'plus']" />
          Choose file
          <input id="play_data" type="file" @change="onPlayDataUploaded" accept=".db" multiple required />
        </label>
        <div class="btn" :class="score_db ? 'btn-outline-success' : 'btn-outline-danger'">
          score.db
        </div>
        <div class="btn" :class="score_log_db ? 'btn-outline-success' : 'btn-outline-danger'">
          scorelog.db
        </div>
        <button type="submit" class="btn" :class="ready_upload_play_data ? 'btn-info' : 'btn-outline-info'"
          :disabled="!ready_upload_play_data" @click="uploadPlayData">
          <span v-if="play_data_loading || play_data_uploading" class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
          {{ play_data_loading ? "読み込み中" : play_data_uploading ? "送信中..." : "送信" }}
        </button>
        <router-link v-if="is_play_data_uploaded" class="btn" :to="{
          path: '/stats',
          query: Object.assign({}, $route.query, { user_id: user_id })
        }">
          結果を見る
        </router-link>
      </form>
    </div>
    <hr />
    <div>
      表示されない曲がある場合は、songdata.dbをアップロードしてください。
      <form>
        <label for="song_data" class="btn btn-primary">
          <font-awesome-icon :icon="['fas', 'plus']" />
          Choose file
          <input id="song_data" type="file" @change="onSongDataUploaded" accept=".db" multiple required />
        </label>
        <div class="btn" :class="song_data_db ? 'btn-outline-success' : 'btn-outline-danger'">
          songdata.db
        </div>
        <button type="submit" class="btn" :class="ready_upload_song_data ? 'btn-info' : 'btn-outline-info'"
          :disabled="!ready_upload_song_data" @click="uploadSongData">
          <span v-if="song_data_loading || song_data_uploading" class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
          {{ song_data_loading ? "読み込み中" : song_data_uploading ? "送信中..." : "送信" }}
        </button>
        <div class="btn">{{ song_data_message }}</div>
      </form>
    </div>
    <br />
  </div>
</template>

<style scoped>
#data-uploader {
  padding-top: 20px;
}

input#play_data {
  display: none;
}

input#song_data {
  display: none;
}

label {
  margin-bottom: 0;
}
</style>
