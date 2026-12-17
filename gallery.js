/*jslint browser */

"use strict";

const MOBILE_QUERY = "(max-width: 600px)";
const PER_VIEW_MOBILE = 1;
const PER_VIEW_DESKTOP = 3;

function initGallery(gallery) {
    const track = gallery.querySelector(".track");
    const total = track.children.length;
    const prevButton = gallery.querySelector(".arrow-prev");
    const nextButton = gallery.querySelector(".arrow-next");
    const dots = gallery.querySelector(".pager-dots");
    const status = gallery.querySelector(".pager-status");

    let perView = 1;
    let pageCount = 1;
    let page = 0;

    // Сколько картинок на экране: 1 на телефоне, 3 на широком экране.
    // Значение записываем в CSS-переменную прямо в элемент: так оно
    // всегда главнее любых правил из style.css.
    function readPerView() {
        return (
            window.matchMedia(MOBILE_QUERY).matches
            ? PER_VIEW_MOBILE
            : PER_VIEW_DESKTOP
        );
    }

    // Номер первой картинки на текущей странице.
    // Последняя страница не уезжает за конец ленты.
    function firstIndex() {
        return Math.max(0, Math.min(page * perView, total - perView));
    }

    function render() {
        const offset = firstIndex() * (100 / perView);

        track.style.transform = "translateX(-" + offset + "%)";
        prevButton.disabled = (page === 0);
        nextButton.disabled = (page === pageCount - 1);
        status.textContent = "Страница " + (page + 1) + " из " + pageCount;

        Array.from(dots.children).forEach(function (dot, index) {
            if (index === page) {
                dot.setAttribute("aria-current", "true");
            } else {
                dot.removeAttribute("aria-current");
            }
        });
    }

    function goToPage(number) {
        page = Math.max(0, Math.min(number, pageCount - 1));
        render();
    }

    function buildPager() {
        dots.textContent = "";
        Array.from({"length": pageCount}).forEach(function (ignore, index) {
            const dot = document.createElement("button");
            dot.type = "button";
            dot.className = "dot";
            dot.dataset.page = String(index);
            dot.setAttribute("aria-label", "Страница " + (index + 1));
            dots.appendChild(dot);
        });
    }

    // Пересчет при загрузке и при смене размера окна (3 картинки / 1)
    function relayout() {
        const first = firstIndex();

        perView = readPerView();
        gallery.style.setProperty("--per-view", String(perView));
        pageCount = Math.ceil(total / perView);
        page = Math.min(Math.floor(first / perView), pageCount - 1);
        buildPager();
        render();
    }

    prevButton.addEventListener("click", function () {
        goToPage(page - 1);
    });

    nextButton.addEventListener("click", function () {
        goToPage(page + 1);
    });

    dots.addEventListener("click", function (event) {
        const dot = event.target.closest("button");

        if (dot) {
            goToPage(Number(dot.dataset.page));
        }
    });

    gallery.addEventListener("keydown", function (event) {
        if (event.key === "ArrowLeft") {
            goToPage(page - 1);
        } else if (event.key === "ArrowRight") {
            goToPage(page + 1);
        }
    });

    window.addEventListener("resize", relayout);

    relayout();
}

document.addEventListener("DOMContentLoaded", function () {
    initGallery(document.getElementById("gallery"));
});