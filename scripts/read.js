const bookID = String(
    new URLSearchParams(window.location.search).get("id")
);

let thisbook = [];
fetch("https://gutendex.com/books/" + bookID+"/")
    .then(res => res.json())
    .then(found => {
        thisbook = found;
        const readerURL =
            found.formats["text/html"] ||
            found.formats["text/plain"] ||
            found.formats["application/epub+zip"];

        document.querySelector("iframe").src = readerURL;

        console.log("Book:", found.title);
        console.log("Reader:", readerURL);
    });

const likeButton = document.getElementsByClassName("like")[0];
const bookmarkButton = document.getElementsByClassName("bookmark")[0];

const hisRef = db.collection("recently").doc(uid).collection("items").doc(bookID);
function recent() {
    hisRef.set({
        timeAdd: firebase.firestore.FieldValue.serverTimestamp()
    }).then(() => {

        db.collection("recently").doc(uid).collection("items")
            .orderBy("timeAdd", "desc")
            .get()
            .then((snap) => {
                const batch = db.batch();

                snap.docs.slice(16).forEach(doc => {
                    batch.delete(doc.ref);
                });

                batch.commit().then(() => {
                    listenUser(uid);
                });
            });
    });
}
recent();
const favRef = db.collection("favourites").doc(uid).collection("items").doc(bookID);
const markRef = db.collection("bookmarks").doc(uid).collection("items").doc(bookID);
function favourite() {
    favRef.get().then((doc) => {
        if (!doc.exists) {
            favRef.set({
                timeAdd: firebase.firestore.FieldValue.serverTimestamp()
            }).then(() => {
                likeButton.classList.add("anim");
                listenUser(uid);
            });
        } else {
            favRef.delete().then(() => {
                likeButton.classList.remove("anim");
                listenUser(uid);
            });
        }
    });
}
function bookmark() {
    markRef.get().then((doc) => {
        if (!doc.exists) {
            markRef.set({
                timeAdd: firebase.firestore.FieldValue.serverTimestamp()
            }).then(() => {
                bookmarkButton.classList.add("anim");
                listenUser(uid);
            });
        } else {
            markRef.delete().then(() => {
                bookmarkButton.classList.remove("anim");
                listenUser(uid);
            });
        }
    });
}

markRef.get().then((doc) => {
    if (doc.exists){
        bookmarkButton.classList.add("anim");
    }
});
favRef.get().then((doc) => {
    if (doc.exists){
        likeButton.classList.add("anim");
    }
});

function back(){
    window.location.href = "book-info.html?id="+bookID;
}
const ta = document.querySelector('textarea');
const cmtButtons = document.getElementsByClassName('user-comment-buttons')[0];

ta.addEventListener('input', () => {
    ta.style.height = 'auto';                 // reset first so it can shrink too
    cmtButtons.style.display = "flex"
    ta.style.height = ta.scrollHeight + 'px'; // then fit to content
    if (ta.value === '') {
        cmtButtons.style.display = 'none';
    }
});
ta.addEventListener('blur', () => {
    if (ta.scrollHeight > 37){
        ta.style.width = "75vw"
    }
});

function clearText(){
    ta.value = "";
    ta.style.height = 'auto';
    cmtButtons.style.display = 'none';
    ta.focus();
}

async function addComment(){
    const text = ta.value.trim();
    if (!text) return;

    const cmtRef = db.collection("comments").doc(bookID).collection("items");
    await cmtRef.add({
        uid: uid,
        text: text,
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    }).then(() => {
        clearText();
        getComments();
    });
}

const commentCount = 10; 
function escapeHTML(s) {
    return String(s)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");
}
async function getComments() {
    try {
        const doc = await db.collection("comments").doc(bookID).collection("items").orderBy("createdAt","desc").get();
        const allCmts = doc.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
        }));
        let printComment = "";
        console.log(allCmts);
        for(let i = 0;i<allCmts.length;i++){
            const comment = allCmts[i];
            const cmtUid = comment.uid;
            const doc = await db.collection("users").doc(cmtUid).get();
            const cmtData = doc.data();
            
            const cmtName = cmtData.name;
            const cmtAvatarLetter = cmtData.name[0];
            const cmtId = comment.id;
            const cmterId = comment.uid;
            
            const cmtText = escapeHTML(comment.text).replace(/\n/g, "<br>");
            console.log(cmtId);

            const isYou = (cmterId === uid); 

            const likeRef = db.collection("comments").doc(bookID).collection("items").doc(cmtId).collection("likes");
            const likesCount = (await likeRef.get()).size;
            const isLiked = (await likeRef.doc(uid).get()).exists;

            const dislikeRef = db.collection("comments").doc(bookID).collection("items").doc(cmtId).collection("dislikes");
            const dislikesCount = (await dislikeRef.get()).size;
            const isDisliked = (await dislikeRef.doc(uid).get()).exists;

            printComment += 
            `
                <div class="comment-container" data-uid="${cmtId}">
                    <button class="comment-avatar">${cmtAvatarLetter}</button>
                    <div class="comment">

                        <div class="comment-functions">
                            <a href="">${cmtName}</a>
                            <div class="comment-others">
                                <span><button onclick="showUtils(this)">
                                    <i class="fa-solid fa-ellipsis"></i>
                                </button></span>
                                <div class="comment-utils">
                                    ${isYou ? "" : `<button><i class="fa-solid fa-flag"></i>Report</button>`}
                                    ${!isYou ? "" : `<button onclick="editComment(this)"><i class="fa-solid fa-pen"></i>Edit</button>
                                    <button onclick="deleteComment(this)"><i class="fa-solid fa-trash"></i>Delete</button>`}
                                </div>
                            </div>
                        </div>

                        <p class="comment-text">
                            ${cmtText}
                        </p>
                        <div class="actions">
                            <div class="likes">
                                <button onclick="like(this)">
                                    <i class="fa-regular fa-thumbs-up ${!isLiked ? "" : `fa-solid`}"></i>
                                </button>
                                <p class="likes-count">${likesCount}</p>
                            </div>
                            <div class="dislikes">
                                <button onclick="dislike(this)">
                                    <i class="fa-regular fa-thumbs-down ${!isDisliked ? "" : `fa-solid`}"></i>
                                </button>
                                <p class="dislikes-count">${dislikesCount}</p>
                            </div>
                            
                            <button class="reply">Reply</button>
                        </div>
                    </div>
                </div>
            `;
        }
        document.querySelector(".all-comments").innerHTML = printComment;
        document.getElementById("numbers").innerHTML = String(allCmts.length)+" Comments";



    }catch(error) {
        console.error(error);
    }
}
getComments()
//#region utils
function showUtils(btn) {
    const comment = btn.closest(".comment");
    const utilsBox = comment.querySelector(".comment-utils");
    const opening = utilsBox.style.display === "flex";
    document.querySelectorAll('.comment-utils').forEach(u => {
        u.style.display = 'none';
    });
    if (!opening) utilsBox.style.display = "flex";
}
async function deleteComment(btn) {
    const commentId = btn.closest('.comment-container').dataset.uid;
    try {
        const doc = await db.collection("comments").doc(bookID).collection("items").doc(commentId).delete();
        getComments();
        

    }catch(error) {
        console.error(error);
    }
}
async function editComment(btn) {
    const comment = btn.closest('.comment');
    const rawText = comment.querySelector('.comment-text');
    const commentId = btn.closest('.comment-container').dataset.uid;
    
    document.querySelectorAll('.comment-utils').forEach(u => {
        u.style.display = 'none';
    });

    let ogText;
    try {
        const doc = await db.collection("comments").doc(bookID).collection("items").doc(commentId).get();
        ogText = doc.data().text;
    } catch (error) {
        console.error(error);
        return;
    }

    const replaceEdit = document.createElement('div');
    replaceEdit.className = 'comment-edit';
    replaceEdit.innerHTML = `
        <textarea rows="1" id="reply-comment"></textarea>
        <div class="user-comment-buttons" style="display:flex">
            <button class="clear"><i class="fa-solid fa-xmark"></i></button>
            <button class="send">Save</button>
        </div>
    `;

    const editTa = replaceEdit.querySelector('textarea');
    editTa.value = ogText;
    editTa.style.width = '75vw';

    rawText.replaceWith(replaceEdit);

    const grow = () => {
        editTa.style.height = 'auto';
        editTa.style.height = editTa.scrollHeight + 'px';
    };
    editTa.addEventListener('input', grow);
    grow();

    editTa.focus();
    //cancel edit
    replaceEdit.querySelector('.clear').onclick = () => replaceEdit.replaceWith(rawText);
    //save edit
    replaceEdit.querySelector('.send').onclick = async () => {
        const newText = editTa.value.trim();
        if (!newText || newText == rawText.innerHTML.trim()){
            replaceEdit.replaceWith(rawText);
            return;
        }
        try {
            await db.collection("comments").doc(bookID).collection("items").doc(commentId).update({text: newText});
            getComments();
        } catch (error) {
            console.error(error);
        }
    };
}

//#endregion
//#region like/dislike/reply
async function like(btn){
    const likeParent = btn.closest(".likes");
    const icon = likeParent.querySelector('i');
    const liked = icon.classList.toggle('fa-solid');

    const likeCountRef = likeParent.querySelector(".likes-count");
    let likeCount = Number(likeCountRef.textContent);
    console.log(likeCount);

    const commentId = btn.closest('.comment-container').dataset.uid;
    const likeRef = db.collection("comments").doc(bookID).collection("items").doc(commentId).collection("likes").doc(uid);
    if (liked){
        likeCountRef.innerHTML = likeCount + 1;
        await likeRef.set({
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        console.log("liked");
    }else{
        likeCountRef.innerHTML = likeCount - 1;
        await likeRef.delete();
        console.log("unliked");
    }
}
async function dislike(btn){
    const dislikeParent = btn.closest(".dislikes");
    const disicon = dislikeParent.querySelector('i');
    const disliked = disicon.classList.toggle('fa-solid');

    const dislikeCountRef = dislikeParent.querySelector(".dislikes-count");
    let dislikeCount = Number(dislikeCountRef.textContent);
    console.log(dislikeCount);

    const commentId = btn.closest('.comment-container').dataset.uid;
    const dislikeRef = db.collection("comments").doc(bookID).collection("items").doc(commentId).collection("dislikes").doc(uid);
    if (disliked){
        dislikeCountRef.innerHTML = dislikeCount + 1;
        await dislikeRef.set({
            createdAt: firebase.firestore.FieldValue.serverTimestamp()
        });
        console.log("disliked");
    }else{
        dislikeCountRef.innerHTML = dislikeCount - 1;
        await dislikeRef.delete();
        console.log("undisliked");
    }
}
//#endregion
//load commenter avatar
async function loadCommenterAva() {
    const accAva = await db.collection("users").doc(uid).get();
    const ava = accAva.data();
    document.getElementsByClassName("avatar")[0].textContent = ava.name[0];
}
loadCommenterAva();