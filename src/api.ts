import Scores from "./models/scores"
import * as log from "loglevel"
import Songs from "./models/songs"
import Tables from "./models/difficultyTable"
import PlayStats from "./models/playStats"
import { UserInfo } from "@/store/session"
import { AccountD } from "./types/generated/account"
import { RankingD } from "./types/generated/ranking"
import type { CustomTableBodyD } from "./types/generated/custom_table_body"
import type { CustomTableHeaderD } from "./types/generated/custom_table_header"
import type { DetailD } from "./types/generated/detail"
import type { ScoreD } from "./types/generated/score"
import type { ScoreUploadInfoD } from "./types/generated/score_upload_info"
import type { SongsD } from "./types/generated/songs"
import type { StatsD } from "./types/generated/stats"
import type { TablesD } from "./types/generated/tables"
import type { UploadsD } from "./types/generated/uploads"
import type { UsersD } from "./types/generated/users"
import UploadStats from "./models/uploadStats"
import UploadScores from "./models/upload_scores"

export default class Api {
    host: string = process.env.VUE_APP_HOST


    /**
     * @public
     * @param {string|null} token
     * @returns {Promise<AccountD | null>}
     */
    static async get_account(token: string | null): Promise<AccountD | null> {
        if (token === null) {
            log.error("Token is not set")
            return null;
        }
        const obj = new Api()
        const uri = obj.host + "/account"
        const headers: any = {
            'session-token': token,
            'access-control-request-headers': 'session-token,content-type'
        }
        const init = { headers }
        return await fetch(uri, init).then(obj.handler).catch(obj.error)
    }

    /**
     * @public
     * @param {string} token
     * @returns {[]| {error:*}}>}
     */
    static async get_user_list(token: string | null): Promise<UsersD[]> {
        const obj = new Api()
        const url = obj.host + "/users"
        const headers: any = { 'session-token': token }
        const init = { headers }
        return await fetch(url, init).then(obj.handler).catch(obj.error)
    }

    static get_table_header_url(user_id: number, selected_id: number): string {
        const obj = new Api()
        return obj.host + "/recommend_table/" + user_id + "/" + selected_id + "/table.html"
    }

    static async get_table_header(user_id: number, selected_id: number): Promise<CustomTableHeaderD> {
        const obj = new Api()
        const url = obj.host + "/recommend_table/" + user_id + "/" + selected_id + "/header.json"
        const headers: any = { 'access-control-request-headers': 'session-token,content-type' }
        const init = { headers }
        return await fetch(url, init).then(obj.handler).catch(obj.error)
    }

    static async get_table(user_id: number, selected_id: number): Promise<CustomTableBodyD[]> {
        const obj = new Api()
        const url = obj.host + "/recommend_table/" + user_id + "/" + selected_id + "/score.json"
        const headers: any = { 'access-control-request-headers': 'session-token,content-type' }
        const init = { headers }
        return await fetch(url, init).then(obj.handler).catch(obj.error)
    }

    /**
     *
     * @param {Date} since
     * @param {Date} until
     * @param {number} user_id
     * @param {string} token
     * @returns {Promise<null|{user_id: number, user_name: string, score: {}}>}
     */
    static async fetch_score(since: Date, until: Date, user_id: number, token: string | null): Promise<Scores | null> {
        const obj = new Api()
        const url = obj.host + "/detail/?since=" + since.toISOString() + "&until=" + until.toISOString() + "&user_id=" + user_id
        const headers: any = { 'session-token': token }
        const init = { headers }
        try {
            /**
             * @type {({user_id: number, user_name: string, score: {}, error: string})}
             */
            const json: DetailD = await fetch(url, init).then(obj.handler).catch(obj.error)
            if (json.error) {
                log.debug(json)
                return null
            }
            return new Scores(json.score, json.user_name, json.user_id)
        } catch (e) {
            log.error(e)
            return null
        }
    }

    static async fetch_upload_score(upload_id: number, token: string | null): Promise<UploadScores | null> {
        const obj = new Api()
        const url = obj.host + "/upload/"+ upload_id
        const headers: any = { 'session-token': token }
        const init = { headers }
        try {
            /**
             * @type {({user_id: number, user_name: string, score: {}, songs: {}, error: string})}
             */
            const json: ScoreUploadInfoD = await fetch(url, init).then(obj.handler).catch(obj.error)
            if (json.error) {
                log.debug(json)
                return null
            }
            return new UploadScores(new Scores(json.score, json.user_name, json.user_id), new Songs(json.songs))
        } catch (e) {
            log.error(e)
            return null
        }
    }

    static async fetch_score_log(user_id: number, hash: string, token: string | null): Promise<ScoreD> {
        const obj = new Api()
        const url = obj.host + "/score/?user_id=" + user_id + "&sha256=" + hash
        const headers: any = { 'session-token': token }
        const init = { headers }
        return await fetch(url, init).then(obj.handler).catch(obj.error)
    }

    static async fetch_my_score(hash: string, token: string | null): Promise<ScoreD> {
        const obj = new Api()
        const url = obj.host + "/score/my?sha256=" + hash
        const headers: any = { 'session-token': token }
        const init = { headers }
        return await fetch(url, init).then(obj.handler).catch(obj.error)
    }

    /**
     * @public
     * @param {string|null} token
     * @param {string} sha256
     * @returns {Promise<RankingD>}>}
     */
    static async fetch_ranking(token: string | null, sha256: string): Promise<RankingD> {
        const obj = new Api()
        const uri = obj.host + "/ranking/?sha256=" + sha256
        const headers: any = { 'session-token': token }
        const init = { headers }
        return await fetch(uri, init).then(obj.handler).catch(obj.error)
    }

    /**
     * @param {string} token
     * @returns {Promise<Songs>}
     */
    static async fetch_songs(token: string | null): Promise<Songs> {
        const obj = new Api()
        const uri = obj.host + "/songs"
        const headers: any = { 'session-token': token }
        const init = { headers }
        const songs: SongsD[] = await fetch(uri, init).then(obj.handler).catch(obj.error)
        return new Songs(songs)
    }

    /**
     * @param {string} token
     * @returns {Promise<Tables>}
     */
    static async fetch_tables(token: string | null): Promise<Tables> {
        const obj = new Api()
        const uri = obj.host + "/tables"
        const headers: any = { 'session-token': token }
        const init = { headers }
        const tables: TablesD[] = await fetch(uri, init).then(obj.handler).catch(obj.error)
        return new Tables(tables)
    }

    /**
     * @param {string} token
     * @param {number} user_id
     * @returns {Promise<Object>}
     */
    static async fetch_play_stats(token: string | null): Promise<PlayStats> {
        const obj = new Api()
        const uri = obj.host + "/stats/my"
        const headers: any = { 'session-token': token }
        const init = { headers }
        const stats: StatsD = await fetch(uri, init).then(obj.handler).catch(obj.error)
        return new PlayStats(stats)
    }

    static async fetch_upload_list(token: string | null): Promise<UploadStats> {
        const obj = new Api()
        const uri = obj.host + "/uploads/my"
        const headers: any = { 'session-token': token }
        const init = { headers }
        const uploads: UploadsD[] = await fetch(uri, init).then(obj.handler).catch(obj.error)
        return new UploadStats(uploads)
    }

    static async logout(token: string | null) {
        const obj = new Api()
        const uri = obj.host + "/logout"
        const headers: any = { 'session-token': token }
        const init = { headers }
        await fetch(uri, init).then(obj.handler).catch(obj.error)
    }

    static async change_user_name(token: string, name: string): Promise<UserInfo> {
        const obj = new Api()
        const uri = obj.host + "/user/name"
        const body = JSON.stringify({ 'changed_name': name })
        const headers: any = {
            'session-token': token,
            'content-type': 'application/json'
        }
        const init = {
            headers,
            method: 'POST',
            body: body
        }
        return await fetch(uri, init).then(obj.handler).catch(obj.error)
    }

    static async change_visibility(token: string, visibility: boolean): Promise<UserInfo> {
        const obj = new Api()
        const uri = obj.host + "/user/visibility"
        const body = JSON.stringify({ 'visibility': visibility ? true : false })
        const headers: any = {
            'session-token': token,
            'content-type': 'application/json'
        }
        const init = {
            headers,
            method: 'POST',
            body: body
        }
        return await fetch(uri, init).then(obj.handler).catch(obj.error)
    }

    static async upload_play_data(token: string | null, score: ArrayBuffer, scorelog: ArrayBuffer) {
        const obj = new Api()
        const uri = obj.host + "/upload/play_data"
        const formData = new FormData()

        const scoreBlob = new Blob([score], { type: 'application/octet-stream' })
        const scorelogBlob = new Blob([scorelog], { type: 'application/octet-stream' })
        formData.append("score", scoreBlob)
        formData.append("scorelog", scorelogBlob)
        const headers: any = {
            'session-token': token,
            'access-control-request-headers': 'session-token,content-type'
        }
        const init = {
            method: 'POST',
            headers,
            body: formData
        }
        return await fetch(uri, init).then(obj.handler).catch(obj.error)
    }

    static async upload_song_data(token: string | null, arrayBuffer: ArrayBuffer) {
        const obj = new Api()
        const uri = obj.host + "/upload/song_data"
        const formData = new FormData()
        const blob = new Blob([arrayBuffer], { type: 'application/octet-stream' })
        formData.append("songdata", blob)
        const headers: any = {
            'session-token': token,
            'access-control-request-headers': 'session-token,content-type'
        }
        const init = {
            method: 'POST',
            headers,
            body: formData
        }
        log.debug(init);
        return await fetch(uri, init).then(obj.handler).catch(obj.error)
    }

    static async reset_score(token: string | null) {
        const obj = new Api()
        const uri = obj.host + "/reset"
        const headers: any = {
            'session-token': token,
        }
        const init = {
            headers,
            method: 'POST',
        }
        return await fetch(uri, init).then(obj.handler).catch(obj.error)
    }

    async handler(response: any) {
        log.debug(response)
        if (response.status === 401) {
            log.debug("Need Login")
        }
        if (!response.ok) {
            log.debug(response)
        }
        return response.json()
    }

    /**
     * @param response
     * @returns {Promise<{error}>}
     */
    async error(response: any) {
        return { 'error': response }
    }
}