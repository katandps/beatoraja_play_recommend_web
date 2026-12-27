import Scores from "./scores";
import Songs from "./songs";

export default class UploadScores {
    score: Scores;
    songs: Songs;

    constructor(score: Scores, songs: Songs) {
        this.score = score;
        this.songs = songs;
    }
}