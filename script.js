// ALPINE ASCENTS | JAVASCRIPT
// HTML buttons call these functions with onclick.
// This helper finds an HTML element by its id.
function getElement(id) {
    return document.getElementById(id);
}
function setText(id, text) {
    getElement(id).textContent = text;
}

// 1. VISITOR COUNTER (only counts visits in this browser)
let visits = 1;
try {
    let oldCount = Number(localStorage.getItem('alpineVisits'));
    if (Number.isFinite(oldCount) && oldCount >= 0) {
        visits = Math.floor(oldCount) + 1;
    }
    localStorage.setItem('alpineVisits', visits);
} catch (error) {
    // Keep the default count if browser storage is blocked.
}
setText('visitor-count', visits);
setText('copyright-year', new Date().getFullYear());

// 2. MOBILE MENU
let menu = getElement('mobile-nav');
let menuButton = getElement('menu-toggle');

// One function controls both opening and closing the menu.
function setMenu(open) {
    menu.hidden = !open;
    menuButton.setAttribute('aria-expanded', open);
    if (open) {
        menuButton.setAttribute('aria-label', 'Close menu');
    } else {
        menuButton.setAttribute('aria-label', 'Open menu');
    }
}
function toggleMenu() { setMenu(menu.hidden); }
window.addEventListener('resize', function () {
    if (window.innerWidth > 920) setMenu(false);
});

// 3. NAVIGATION: highlight the selected menu link.
let links = document.querySelectorAll('.desktop-nav a, #mobile-nav a');
let sections = document.querySelectorAll('main > section[id]');

function highlightMenu(id) {
    for (let link of links) {
        let selected = link.getAttribute('href') === '#' + id;
        link.classList.toggle('active', selected);
        if (selected) {
            link.setAttribute('aria-current', 'location');
        } else {
            link.removeAttribute('aria-current');
        }
    }
}
function selectMenu(id) {
    highlightMenu(id);
    setMenu(false);
}
// Find the current section while the user scrolls.
function highlightOnScroll() {
    let current = 'home';
    let readingPosition = window.innerHeight * 0.4;
    for (let section of sections) {
        if (section.getBoundingClientRect().top <= readingPosition) {
            current = section.id;
        }
    }
    if (['intro', 'history', 'styles', 'techniques'].includes(current)) current = 'learn';
    if (current === 'stories') current = 'records';
    highlightMenu(current);
}
window.addEventListener('scroll', highlightOnScroll);
highlightOnScroll();

// Reusable button highlight: CSS controls the color.
function markButton(button, className, selected) {
    button.classList.toggle(className, selected);
    button.setAttribute('aria-pressed', selected);
}
// 4. GALLERY FILTER: All, Peaks or Journeys.
let filterButtons = document.querySelectorAll('.filter-btn');
let pictures = document.querySelectorAll('.gallery-item');
function filterGallery(category) {
    let grid = document.querySelector('.gallery-grid');
    grid.classList.toggle('is-filtered', category !== 'all');

    for (let button of filterButtons) {
        markButton(button, 'active', button.dataset.filter === category);
    }
    for (let picture of pictures) {
        let showPicture = category === 'all' || picture.dataset.category === category;
        picture.hidden = !showPicture;
    }
}

// 5. GALLERY PREVIEW: display the selected photo in a dialog.
let photoDialog = getElement('image-modal');
function openPicture(button) {
    let photo = getElement('modal-image');
    photo.src = button.querySelector('img').src;
    photo.alt = button.dataset.caption;
    setText('modal-caption', button.dataset.caption);
    photoDialog.showModal();
}
function closePicture() { photoDialog.close(); }
function closeOutside(event) {
    if (event.target === photoDialog) closePicture();
}

// 6. CLUBS AND MAPS: information for three clubs.
let clubs = [
    { name: 'Nepal Mountaineering Association',
        address: 'Kathmandu, Nepal',
        description: 'A national mountain organization supporting mountaineering-related activities and education in Nepal.',
        website: 'https://www.nepalmountaineering.org/' },
    { name: 'American Alpine Club',
        address: 'Golden, Colorado, USA',
        description: 'A US nonprofit that supports climbing community, education and mountain history.',
        website: 'https://americanalpineclub.org/' },
    { name: 'British Mountaineering Council',
        address: 'Manchester, United Kingdom',
        description: 'A representative body for hill walkers, climbers and mountaineers in England and Wales.',
        website: 'https://thebmc.co.uk/' }
];
function showClub(index) {
    let club = clubs[index];
    setText('club-name', club.name);
    setText('club-address', club.address);
    setText('club-description', club.description);
    getElement('club-official').href = club.website;

    // Prepare the club name and address for a Google Maps URL.
    let place = encodeURIComponent(club.name + ', ' + club.address);
    getElement('club-map').src = 'https://www.google.com/maps?q=' + place + '&output=embed';
    getElement('open-map').href = 'https://www.google.com/maps/search/?api=1&query=' + place;

    for (let button of document.querySelectorAll('.club-item')) {
        markButton(button, 'selected', Number(button.dataset.club) === index);
    }
}

// 7. LIVE TICKER: display the current date and time every second.
let locationText = 'Location not shared';
function updateTicker() {
    let now = new Date();
    let date = now.toLocaleDateString(undefined, {weekday: 'short', day: '2-digit', month: 'short', year: 'numeric'});
    let time = now.toLocaleTimeString(undefined, {hour: '2-digit', minute: '2-digit', second: '2-digit'});
    let message = 'TODAY: ' + date + '     •     LOCAL TIME: ' + time + '     •     ' + locationText + '     ✦     ';
    setText('ticker-info', message);
    setText('ticker-info-repeat', message);
}
updateTicker();
setInterval(updateTicker, 1000);

// 8. GEOLOCATION: request permission and show latitude/longitude.
function getLocation() {
    if (!navigator.geolocation) {
        showLocation('Location not supported');
        return;
    }
    showLocation('Requesting location permission...');
    navigator.geolocation.getCurrentPosition(locationFound, locationFailed, {timeout: 10000});
}
function locationFound(position) {
    let lat = position.coords.latitude.toFixed(2);
    let lon = position.coords.longitude.toFixed(2);
    showLocation('Location: ' + lat + '°, ' + lon + '°');
}
function locationFailed() {
    showLocation('Location unavailable / not allowed');
}
function showLocation(message) {
    locationText = message;
    updateTicker();
}
