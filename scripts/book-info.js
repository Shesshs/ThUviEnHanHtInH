const categoryLimit = 2
let cateLimit = categoryLimit;

let thisbook = [];
const bookID = Number(
    new URLSearchParams(window.location.search).get("id")
);
let cateFull = [];
let randomCate = "";

function getNumb(_var) {
    const numbers = String(_var);
    let hei = 0;
    const minH = 50
    for (let i = 0; i < numbers.length - 1; i++) {
        hei = Math.max(hei, Number(numbers.slice(i, i + 2)));
    }
    
    return Math.max(hei,minH);;
}

function getHex(_var) {
    const numbers = String(_var);

    if (numbers.length < 6) {
        return numbers.padEnd(6, "0");
    }

    return numbers.slice(0, 6);
}

console.log(bookID)
function categoring(){
    cateFull = thisbook.bookshelves.map(
        repl => repl.replace("Category:", "")
    );
    

    const cate = cateFull.slice(0, cateLimit);
    const delCate = cateFull.length - cateLimit;

    const categories = document.querySelector(".categories-info");
    categories.innerHTML = "";

    cate.forEach(category => {
        const subject = document.createElement("div");
        subject.textContent = category;
        categories.appendChild(subject);
    });

    if (delCate > 0){
        const more = document.createElement("div");
        more.id = "moreCate";
        more.textContent = delCate + " More...";
        categories.appendChild(more);
    }
}

async function fetchCate(topic) {
    try {
        const res = await fetch(`https://gutendex.com/books/?page=1&topic=${encodeURIComponent(topic.trim())}`);
        if (!res.ok) throw new Error("error");
        const data = await res.json();
        return data.results.filter(book => book.id !== Number(bookID));
    } catch {
        console.log("again");
        await new Promise(r => setTimeout(r, 3000));
        return fetchCate(topic);
    }
}

fetch("https://gutendex.com/books/" + bookID+"/")
    .then(res => res.json())
    .then(book => {
        thisbook = book;
        const cover = book.formats["image/jpeg"] || "";
        const title = book.title;

        const desc = book.summaries[0] ?? "*No description";
        const artistList = book.authors.map(artist => artist.name.replace(",", ""));
        document.querySelector("h3").textContent = `Authors: ${artistList.join(", ")}`;

        console.log(artistList);
        document.querySelector("img").src = cover; 
        document.getElementById("title").textContent = title;
        document.querySelector("p").textContent = desc;
        categoring();
        randomCate = cateFull[Math.floor(Math.random() * cateFull.length)];
        console.log(randomCate);
        return fetchCate(randomCate) ?? [];
    })
    .then(related => {
        console.log(related);
            const startBook = 0;
            const sectionBook = related.slice(startBook, startBook + 31);
            const bookData = new Map();
            related.forEach(book => {
                bookData.set(book.id, book);
            });

            const cards = sectionBook.map(book => `
                <div class="book-card" id="${book.id}"
                    style="height: ${getNumb(book.id)*2}px; background-color: #${getHex(book.id)}">
                    <a href="./book-info.html?id=${book.id}"></a>
                </div>
            `).join("");

        document.getElementById("related").innerHTML = cards;
        const bookCards = document.querySelectorAll('.book-card');

        bookCards.forEach(card => {
            card.addEventListener('mouseenter', () => {

                // Get the ID from the card
                const Bid = Number(card.id);

                // Get the actual book object
                const book = bookData.get(Bid);

                const cover = book.formats["image/jpeg"] || "";
                const title = book.title;

                const desc = book.summaries[0] ?? "*No description";

                const cateFull = book.bookshelves.map(repl => repl.replace("Category:", ""));
                const cate = cateFull.slice(0,cateLimit);
                const delCate = cateFull.length-cateLimit;

                const hoverBox = document.createElement('div');

                hoverBox.classList.add('hover-box');

                hoverBox.innerHTML =
                    '<div class="book-info">' +
                        `<div><img src="${cover}" alt=""></div>` +
                        '<div class="book-text">' +
                            `<h2>${title}</h2>` +
                            `<h3>${desc}</h3>` +
                            `<div class="categories"></div>`+
                        '</div>' +
                    '</div>';
                const categories = hoverBox.querySelector(".categories");
                    cate.forEach(category => {
                        const subject = document.createElement("div");
                        subject.textContent = category;
                        categories.appendChild(subject);
                });
                if (delCate>0){
                    const more = document.createElement("div");
                    more.id = "moreCate";
                    more.textContent = String(delCate)+" More...";
                    categories.appendChild(more);
                }
                card.appendChild(hoverBox);

    // Get positions and sizes
                const cardRect = card.getBoundingClientRect();
                const spaceRight = window.innerWidth - cardRect.right;
                const spaceLeft = cardRect.left;
                const spaceTop = cardRect.top;
                const spaceBottom = window.innerHeight - cardRect.bottom;

                // Horizontal
                if (spaceRight >= spaceLeft) {
                    hoverBox.style.left = "100%";
                    hoverBox.style.right = "";
                } else {
                    hoverBox.style.right = "100%";
                    hoverBox.style.left = "";
                }

                // Vertical
                if (spaceTop >= spaceBottom) {
                    hoverBox.style.bottom = "0";
                    hoverBox.style.top = "";
                } else {
                    hoverBox.style.top = "0";
                    hoverBox.style.bottom = "";
                }

                card.hoverBox = hoverBox;
                

            });


            card.addEventListener('mouseleave', () => {

                if (card.hoverBox) {
                    card.hoverBox.remove();
                    card.hoverBox = null;
                }

            });

        });
    })
    .catch(err => console.error(err));


function showhide(){
    cateLimit = cateLimit === categoryLimit ? 100 : categoryLimit;
    categoring();
    document.getElementsByClassName("book-info-texts")[0].classList.toggle("toggled");
    const showMoreText = document.getElementsByClassName("more")[0];
    showMoreText.textContent = showMoreText.textContent === "Show more" ? "Show less" : "Show more";
}
function reading(){
    window.location.href = `read.html?id=${bookID}`;
}