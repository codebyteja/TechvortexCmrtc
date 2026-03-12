const canvas = document.getElementById('bg-canvas');
const ctx = canvas.getContext('2d');

let width, height;

function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();


const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$+-*/=%""\'#&_(),.;:?!\\|{}<>[]^~'.split('');
const fontSize = 14;
let columns = Math.floor(width / fontSize);
let drops = [];

function initMatrix() {
    columns = Math.floor(width / fontSize);
    drops = [];
    for (let x = 0; x < columns; x++) {
        drops[x] = Math.random() * -100; // Start off screen
    }
}
initMatrix();
window.addEventListener('resize', initMatrix);

class Node {
    constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.vx = (Math.random() - 0.5) * 0.5;
        this.vy = (Math.random() - 0.5) * 0.5;
        this.radius = Math.random() * 2 + 1;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;

        if (this.x < 0 || this.x > width) this.vx *= -1;
        if (this.y < 0 || this.y > height) this.vy *= -1;
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#bd00ff';
        ctx.fill();
    }
}

const nodes = [];
// Reduced node count to 25 for better mobile scroll performance
for (let i = 0; i < 25; i++) {
    nodes.push(new Node());
}

let scrollY = 0;
// Added { passive: true } to prevent scroll blocking
window.addEventListener('scroll', () => {
    scrollY = window.scrollY;
}, { passive: true });

function draw() {

    ctx.fillStyle = 'rgba(5, 5, 16, 0.1)';
    ctx.fillRect(0, 0, width, height);

    const scrollModifier = Math.min(1, scrollY / 1000);


    ctx.fillStyle = `rgba(0, 243, 255, ${0.3 + scrollModifier * 0.2})`; // Cyan color
    ctx.font = fontSize + 'px monospace';

    for (let i = 0; i < drops.length; i++) {
        const text = chars[Math.floor(Math.random() * chars.length)];
        ctx.fillText(text, i * fontSize, drops[i] * fontSize);

        if (drops[i] * fontSize > height && Math.random() > 0.975) {
            drops[i] = 0;
        }

        drops[i] += 0.5 + Math.random() * 0.5 + (scrollModifier * 0.5);
    }

    for (let i = 0; i < nodes.length; i++) {
        nodes[i].update();
        nodes[i].draw();

        for (let j = i + 1; j < nodes.length; j++) {
            const dx = nodes[i].x - nodes[j].x;
            const dy = nodes[i].y - nodes[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 100 + (scrollModifier * 50)) { // Connections grow longer on scroll
                ctx.beginPath();
                ctx.moveTo(nodes[i].x, nodes[i].y);
                ctx.lineTo(nodes[j].x, nodes[j].y);
                ctx.strokeStyle = `rgba(189, 0, 255, ${1 - dist / 150})`; // Purple lines
                ctx.lineWidth = 1;
                ctx.stroke();
            }
        }
    }

    requestAnimationFrame(draw);
}

draw();

const revealElements = document.querySelectorAll('.reveal');

const revealCallback = (entries, observer) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
        }
    });
};

const revealOptions = {
    threshold: 0.15,
    rootMargin: "0px 0px -50px 0px"
};

const revealObserver = new IntersectionObserver(revealCallback, revealOptions);
revealElements.forEach(el => revealObserver.observe(el));

// Initialize GSAP ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

// Beautiful GSAP Staggered Card Reveal Animation
gsap.from(".event-card", {
    scrollTrigger: {
        trigger: ".events-section",
        start: "top 80%", // Triggers when the top of the section hits 80% of the viewport height
        toggleActions: "play none none none"
    },
    y: 100,
    opacity: 0,
    duration: 0.8,
    stagger: 0.2, // Super smooth rolling wave effect
    ease: "back.out(1.5)", // Gives it that wonderful energetic bounce
    force3D: true, // Forces hardware acceleration to prevent animation lag
    clearProps: "all" /* Clears gsap properties after animation so CSS hover transitions work properly */
});

// ----- MODAL LOGIC -----

const modal = document.getElementById('eventModal');
const modalOverlay = document.querySelector('.modal-overlay');

function openModal(title, imageSrc, teamText, feeText, prizeText) {
    // Populate Data
    document.getElementById('modal-title').innerText = title;
    document.getElementById('modal-img').src = imageSrc;
    document.getElementById('modal-team').innerText = teamText;
    document.getElementById('modal-fee').innerText = feeText;
    document.getElementById('modal-prizes').innerText = prizeText;

    // Open Modal
    modal.classList.add('open');
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
}

function closeModal() {
    modal.classList.remove('open');
    document.body.style.overflow = 'auto'; // Restore scrolling
}

// Close when clicking outside the modal content
window.onclick = function (event) {
    if (event.target === modalOverlay) {
        closeModal();
    }
}

function openGoogleForm() {
    // Replace this URL with the actual Google Form link later
    window.open('https://docs.google.com/forms/d/e/1FAIpQLSc.../viewform', '_blank');
}

const button = document.querySelector('.cyber-button');
if (button) {
    setInterval(() => {
        if (Math.random() > 0.7) {
            button.style.transform = `translate(${Math.random() * 4 - 2}px, ${Math.random() * 4 - 2}px)`;
            setTimeout(() => {
                button.style.transform = 'translate(0, 0)';
            }, 50);
        }
    }, 2000);
}
