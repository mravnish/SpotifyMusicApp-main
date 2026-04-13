 // It is use for footer:
 document.getElementById('year').textContent = new Date().getFullYear();

let currentSong = new Audio();
let songs = [];
let currFolder = "";

// Convert seconds to mm:ss format
function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) return "00:00";

    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);

    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

// Load songs from info.json
async function getSongs(folder) {
    currFolder = folder;

    let metadata = await fetch(`${folder}/info.json`)
        .then(res => res.json())
        .catch(err => {
            console.error("Failed to load info.json:", err);
            return null;
        });

    if (!metadata || !metadata.songs) {
        console.error("No songs found in info.json");
        return [];
    }

    // FIX: ALWAYS USE encodeURIComponent
    songs = metadata.songs.map(s => encodeURIComponent(s.trim()));

    let list = document.querySelector(".songList ul");
    list.innerHTML = "";

    songs.forEach((songEncoded, index) => {
        let songDecoded = decodeURIComponent(songEncoded);

        let li = document.createElement("li");

        let musicImg = document.createElement("img");
        musicImg.className = "invert";
        musicImg.width = 34;
        musicImg.src = "img/music.svg";

        let infoDiv = document.createElement("div");
        infoDiv.className = "info";
        let nameDiv = document.createElement("div");
        nameDiv.textContent = songDecoded;
        let artistDiv = document.createElement("div");
        artistDiv.textContent = "Artist";
        infoDiv.appendChild(nameDiv);
        infoDiv.appendChild(artistDiv);

        let playNowDiv = document.createElement("div");
        playNowDiv.className = "playnow";
        let playSpan = document.createElement("span");
        playSpan.textContent = "Play Now";
        let playImg = document.createElement("img");
        playImg.className = "invert";
        playImg.src = "img/play.svg";
        playNowDiv.appendChild(playSpan);
        playNowDiv.appendChild(playImg);

        li.appendChild(musicImg);
        li.appendChild(infoDiv);
        li.appendChild(playNowDiv);

        li.addEventListener("click", () => playMusic(songEncoded));

        list.appendChild(li);
    });

    return songs;
}


// Play Music
function playMusic(encodedTrack, pause = false) {
    if (!encodedTrack) {
        console.error("Track missing");
        return;
    }

    let url = `${currFolder}/${encodedTrack}`;
    currentSong.src = url;

    if (!pause) {
        currentSong.play().catch(err => console.error("PLAY ERROR:", err));
        play.src = "img/pause.svg";
    }

    document.querySelector(".songinfo").textContent = decodeURIComponent(encodedTrack);
    document.querySelector(".songtime").innerHTML = "00:00 / 00:00";
}


// Display albums using albums.json
async function displayAlbums() {
    let albums = await fetch("/songs/albums.json")
        .then(res => res.json())
        .catch(err => {
            console.error("Failed to load albums.json:", err);
            return [];
        });

    let cardContainer = document.querySelector(".cardContainer");
    cardContainer.innerHTML = "";

    albums.forEach(album => {
        let card = document.createElement("div");
        card.classList.add("card");
        card.dataset.folder = album.folder;

        let playDiv = document.createElement("div");
        playDiv.className = "play";
        playDiv.innerHTML = '<svg width="16" height="16"><path d="M5 20V4L19 12L5 20Z"/></svg>';

        let coverImg = document.createElement("img");
        coverImg.src = album.folder + "/cover.jpg";

        let titleEl = document.createElement("h2");
        titleEl.textContent = album.title;

        let descEl = document.createElement("p");
        descEl.textContent = album.description;

        card.appendChild(playDiv);
        card.appendChild(coverImg);
        card.appendChild(titleEl);
        card.appendChild(descEl);

        card.addEventListener("click", async () => {
            songs = await getSongs(album.folder);
            if (songs.length > 0) playMusic(songs[0]);
        });

        cardContainer.appendChild(card);
    });
}


// MAIN FUNCTION
async function main() {
    await getSongs("/songs/ncs");
    playMusic(songs[0], true);

    await displayAlbums();

    // Play / Pause button
    play.addEventListener("click", () => {
        if (currentSong.paused) {
            currentSong.play();
            play.src = "img/pause.svg";
        } else {
            currentSong.pause();
            play.src = "img/play.svg";
        }
    });

    // Time update
    currentSong.addEventListener("timeupdate", () => {
        document.querySelector(".songtime").innerHTML =
            `${secondsToMinutesSeconds(currentSong.currentTime)} / ${secondsToMinutesSeconds(currentSong.duration)}`;

        document.querySelector(".circle").style.left =
            (currentSong.currentTime / currentSong.duration) * 100 + "%";
    });

    // Seekbar click
    document.querySelector(".seekbar").addEventListener("click", e => {
        let percent = (e.offsetX / e.target.clientWidth) * 100;
        currentSong.currentTime = (currentSong.duration * percent) / 100;
    });

    // Hamburger
    document.querySelector(".hamburger").addEventListener("click", () => {
        document.querySelector(".left").style.left = "0";
    });

    // Close sidebar
    document.querySelector(".close").addEventListener("click", () => {
        document.querySelector(".left").style.left = "-120%";
    });

    // Previous Song
    previous.addEventListener("click", () => {
        currentSong.pause();
        let index = songs.indexOf(encodeURIComponent(currentSong.src.split("/").pop()));
        if (index > 0) playMusic(songs[index - 1]);
    });

    // Next Song
    next.addEventListener("click", () => {
        currentSong.pause();
        let index = songs.indexOf(encodeURIComponent(currentSong.src.split("/").pop()));
        if (index < songs.length - 1) playMusic(songs[index + 1]);
    });

    // Volume
    document.querySelector(".range input").addEventListener("input", e => {
        currentSong.volume = e.target.value / 100;
    });
}

main();










// console.log("Lets write JavaScript");
// let currentSong = new Audio();
// let songs;
// let currFolder;

// function secondsToMinutesSeconds(seconds) {
//     if (isNaN(seconds) || seconds < 0) {
//         return "00:00";
//     }

//     const minutes = Math.floor(seconds / 60);
//     const remainingSeconds = Math.floor(seconds % 60);

//     const formattedMinutes = String(minutes).padStart(2, '0');
//     const formattedSeconds = String(remainingSeconds).padStart(2, '0');

//     return `${formattedMinutes}:${formattedSeconds}`;
// }

// // async function getSongs(folder) {
// //     currFolder = folder;
// //     console.log("Fetching songs from folder:", folder);

// //     let response = await fetch(folder).then(res => res.text()).catch(err => {
// //         console.error("Failed to fetch songs:", err);
// //         return "";
// //     });

// //     let div = document.createElement("div");
// //     div.innerHTML = response;
// //     let anchors = div.getElementsByTagName("a");

// //     songs = Array.from(anchors)
// //         .filter(anchor => anchor.href.endsWith(".mp3"))
// //         .map(anchor => anchor.href.split(`${folder}/`)[1]);

// //     let songUL = document.querySelector(".songList ul");
// //     songUL.innerHTML = ""; // Clear previous songs

// //     let fragment = document.createDocumentFragment();
// //     for (const song of songs) {
// //         let li = document.createElement("li");
// //         li.innerHTML = `
// //             <img class="invert" width="34" src="img/music.svg" alt="">
// //             <div class="info">
// //                 <div>${song.replaceAll("%20", " ")}</div>
// //                 <div>
// // Udit & Alka</div>
// //             </div>
// //             <div class="playnow">
// //                 <span>Play Now</span>
// //                 <img class="invert" src="img/play.svg" alt="">
// //             </div>`;
// //         li.addEventListener("click", () => playMusic(song.trim()));
// //         fragment.appendChild(li);
// //     }
// //     songUL.appendChild(fragment);

// //     return songs;
// // }


// async function getSongs(folder) {
//     currFolder = folder;
//     console.log("Fetching songs from folder:", folder);

//     // fetch info.json instead of folder listing
//     let metadata = await fetch(`${folder}/info.json`)
//         .then(res => res.json())
//         .catch(err => {
//             console.error("Failed to load info.json:", err);
//             return null;
//         });

//     if (!metadata || !metadata.songs) {
//         console.error("No songs found in info.json");
//         return [];
//     }

//     songs = metadata.songs;

//     let songUL = document.querySelector(".songList ul");
//     songUL.innerHTML = "";

//     let fragment = document.createDocumentFragment();
//     for (const song of songs) {
//         let li = document.createElement("li");
//         li.innerHTML = `
//             <img class="invert" width="34" src="img/music.svg" alt="">
//             <div class="info">
//                 <div>${song.replaceAll("%20", " ")}</div>
//                 <div>Artist</div>
//             </div>
//             <div class="playnow">
//                 <span>Play Now</span>
//                 <img class="invert" src="img/play.svg" alt="">
//             </div>`;
//         li.addEventListener("click", () => playMusic(song.trim()));
//         fragment.appendChild(li);
//     }
//     songUL.appendChild(fragment);

//     return songs;
// }


// const playMusic = (track, pause = false) => {
//     if (!track) {
//         console.error("No track provided to playMusic.");
//         return;
//     }
//     currentSong.src = `${currFolder}/${track}`;
//     console.log("Playing track:", currentSong.src);

//     if (!pause) {
//         currentSong.play().catch(err => console.error("Failed to play song:", err));
//         play.src = "img/pause.svg";
//     }
//     document.querySelector(".songinfo").innerHTML = decodeURI(track);
//     document.querySelector(".songtime").innerHTML = "00:00 / 00:00";
// };


// // async function displayAlbums() {
// //     console.log("Displaying albums");
// //     let response = await fetch("/songs/").then(res => res.text()).catch(err => {
// //         console.log("All Response songs : ", response);
// //         console.error("Failed to fetch albums:", err);
// //         return "";
// //     });

// //     let div = document.createElement("div");
// //     div.innerHTML = response;
// //     let anchors = div.getElementsByTagName("a");
// //     let cardContainer = document.querySelector(".cardContainer");
// //     cardContainer.innerHTML = ""; // Clear previous albums

// //     let fragment = document.createDocumentFragment();
// //     for (const e of anchors) {
// //         if (e.href.includes("/songs") && !e.href.includes(".htaccess")) {
// //             let folder = e.href.replace("http//", "http://").replace(/\/+$/, ""); // Sanitize URL
// //             console.log("Folder URL:", folder);

// //             let metadata = await fetch(`${folder}/info.json`).then(res => res.json()).catch(err => {
// //                 console.error(`Failed to fetch metadata for ${folder}:`, err);
// //                 return {};
// //             });

// //             if (!metadata || !metadata.title || !metadata.description) {
// //                 console.log(`Skipping album without metadata: ${folder}`);
// //                 continue; // Skip if metadata is missing or incomplete
// //             }

// //             let card = document.createElement("div");
// //             card.classList.add("card");
// //             card.dataset.folder = folder;
// //             card.innerHTML = `
// //                 <div class="play">
// //                     <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
// //                         <path d="M5 20V4L19 12L5 20Z" stroke="#141B34" fill="#000" stroke-width="1.5" stroke-linejoin="round" />
// //                     </svg>
// //                 </div>
// //                 <img src="${folder}/cover.jpg" alt="Cover">
// //                 <h2>${metadata.title}</h2>
// //                 <p>${metadata.description}</p>`;
               

// //             card.addEventListener("click", async () => {
// //                 console.log("Fetching Songs");
// //                 songs = await getSongs(folder);
// //                 if (songs && songs.length > 0) {
// //                     playMusic(songs[0]); // Play the first song if available
// //                 } else {
// //                     console.error("No songs found in folder:", folder);
// //                 }
// //             });

// //             fragment.appendChild(card);
// //         }
// //     }
// //     cardContainer.appendChild(fragment);
// // }


// async function displayAlbums() {
//     console.log("Displaying albums");

//     let albums = await fetch("/songs/albums.json")
//         .then(res => res.json())
//         .catch(err => {
//             console.error("Failed to load albums.json:", err);
//             return [];
//         });

//     let cardContainer = document.querySelector(".cardContainer");
//     cardContainer.innerHTML = "";

//     for (const album of albums) {
//         let card = document.createElement("div");
//         card.classList.add("card");
//         card.dataset.folder = album.folder;

//         card.innerHTML = `
//             <div class="play">
//                 <svg width="16" height="16"><path d="M5 20V4L19 12L5 20Z"/></svg>
//             </div>
//             <img src="${album.folder}/cover.jpg" alt="Cover">
//             <h2>${album.title}</h2>
//             <p>${album.description}</p>
//         `;

//         card.addEventListener("click", async () => {
//             songs = await getSongs(album.folder);
//             if (songs.length > 0) {
//                 playMusic(songs[0]);
//             }
//         });

//         cardContainer.appendChild(card);
//     }
// }





// // Change here
// async function main() {
//     await getSongs("/songs/ncs");
//     playMusic(songs[0], true);

//     await displayAlbums();

//     play.addEventListener("click", () => {
//         if (currentSong.paused) {
//             currentSong.play();
//             play.src = "img/pause.svg";
//         } else {
//             currentSong.pause();
//             play.src = "img/play.svg";
//         }
//     });

//     currentSong.addEventListener("timeupdate", () => {
//         document.querySelector(".songtime").innerHTML = `${secondsToMinutesSeconds(currentSong.currentTime)} / ${secondsToMinutesSeconds(currentSong.duration)}`;
//         document.querySelector(".circle").style.left = (currentSong.currentTime / currentSong.duration) * 100 + "%";
//     });

//     document.querySelector(".seekbar").addEventListener("click", e => {
//         let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
//         document.querySelector(".circle").style.left = percent + "%";
//         currentSong.currentTime = ((currentSong.duration) * percent) / 100;
//     });

//     document.querySelector(".hamburger").addEventListener("click", () => {
//         document.querySelector(".left").style.left = "0";
//     });

//     document.querySelector(".close").addEventListener("click", () => {
//         document.querySelector(".left").style.left = "-120%";
//     });

//     previous.addEventListener("click", () => {
//         currentSong.pause();
//         let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0]);
//         if ((index - 1) >= 0) {
//             playMusic(songs[index - 1]);
//         }
//     });

//     next.addEventListener("click", () => {
//         currentSong.pause();
//         let index = songs.indexOf(currentSong.src.split("/").slice(-1)[0]);
//         if ((index + 1) < songs.length) {
//             playMusic(songs[index + 1]);
//         }
//     });

//     document.querySelector(".range").getElementsByTagName("input")[0].addEventListener("change", (e) => {
//         currentSong.volume = parseInt(e.target.value) / 100;
//         if (currentSong.volume > 0) {
//             document.querySelector(".volume>img").src = document.querySelector(".volume>img").src.replace("mute.svg", "volume.svg");
//         }
//     });

//     document.querySelector(".volume>img").addEventListener("click", e => {
//         if (e.target.src.includes("volume.svg")) {
//             e.target.src = e.target.src.replace("volume.svg", "mute.svg");
//             currentSong.volume = 0;
//             document.querySelector(".range").getElementsByTagName("input")[0].value = 0;
//         } else {
//             e.target.src = e.target.src.replace("mute.svg", "volume.svg");
//             currentSong.volume = 0.10;
//             document.querySelector(".range").getElementsByTagName("input")[0].value = 10;
//         }
//     });
// }

// main();
