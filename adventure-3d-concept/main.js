// Ensure plugins are registered
gsap.registerPlugin(ScrollTrigger);

// ==========================================
// Three.js "Blue Planet" Setup
// ==========================================
const canvas = document.querySelector('#webgl-canvas');
const scene = new THREE.Scene();

// Camera setup
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 15;
camera.position.x = 0;
camera.position.y = 0;

// Renderer setup
const renderer = new THREE.WebGLRenderer({
    canvas: canvas,
    alpha: true,
    antialias: true
});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

// Create Particles for "Blue Planet" effect
const particlesGeometry = new THREE.BufferGeometry();
const particlesCount = 3000;

const posArray = new Float32Array(particlesCount * 3);

for(let i = 0; i < particlesCount * 3; i+=3) {
    // Generate particles on a sphere surface for the "planet" look
    const radius = 8;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos((Math.random() * 2) - 1);
    
    // Spread them out slightly
    const offset = (Math.random() - 0.5) * 2;
    const r = radius + offset;
    
    posArray[i] = r * Math.sin(phi) * Math.cos(theta);     // x
    posArray[i+1] = r * Math.sin(phi) * Math.sin(theta);   // y
    posArray[i+2] = r * Math.cos(phi);                     // z
}

particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

// Premium glowing material
const material = new THREE.PointsMaterial({
    size: 0.05,
    color: 0x0077ff,
    transparent: true,
    opacity: 0.8,
    blending: THREE.AdditiveBlending
});

const particlesMesh = new THREE.Points(particlesGeometry, material);
// Move the sphere slightly to the right to offset it
particlesMesh.position.x = 5;
scene.add(particlesMesh);

// Add some floating background dust
const dustGeometry = new THREE.BufferGeometry();
const dustCount = 800;
const dustPosArray = new Float32Array(dustCount * 3);

for(let i=0; i < dustCount * 3; i++) {
    dustPosArray[i] = (Math.random() - 0.5) * 40;
}
dustGeometry.setAttribute('position', new THREE.BufferAttribute(dustPosArray, 3));
const dustMaterial = new THREE.PointsMaterial({
    size: 0.02,
    color: 0xffffff,
    transparent: true,
    opacity: 0.3
});
const dustMesh = new THREE.Points(dustGeometry, dustMaterial);
scene.add(dustMesh);

// Mouse interaction
let mouseX = 0;
let mouseY = 0;
let targetX = 0;
let targetY = 0;
const windowHalfX = window.innerWidth / 2;
const windowHalfY = window.innerHeight / 2;

document.addEventListener('mousemove', (event) => {
    mouseX = (event.clientX - windowHalfX);
    mouseY = (event.clientY - windowHalfY);
});

// Scroll interaction variables
let currentScroll = 0;

window.addEventListener('scroll', () => {
    currentScroll = window.scrollY;
});

// Animation Loop
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);
    
    const elapsedTime = clock.getElapsedTime() * 0.5;

    // Rotate planet slowly
    particlesMesh.rotation.y = elapsedTime * 0.1;
    particlesMesh.rotation.z = elapsedTime * 0.05;
    
    // Rotate dust slowly
    dustMesh.rotation.y = elapsedTime * 0.05;
    
    // Smooth mouse follow
    targetX = mouseX * 0.001;
    targetY = mouseY * 0.001;
    
    particlesMesh.rotation.y += 0.05 * (targetX - particlesMesh.rotation.y);
    particlesMesh.rotation.x += 0.05 * (targetY - particlesMesh.rotation.x);

    // Parallax effect on scroll
    // Move camera down and rotate planet as we scroll down
    camera.position.y = -currentScroll * 0.005;
    particlesMesh.position.x = 5 - (currentScroll * 0.002);
    // Add subtle glow variation
    material.opacity = 0.5 + Math.sin(elapsedTime * 2) * 0.3;

    renderer.render(scene, camera);
}

animate();

// Resize handler
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

// ==========================================
// GSAP Animations and UI Logic
// ==========================================

// Navbar background on scroll
const navbar = document.querySelector('.navbar');
window.addEventListener('scroll', () => {
    if (window.scrollY > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
});

// Initial load animations
const tl = gsap.timeline();

tl.fromTo('.navbar', 
    { y: -50, opacity: 0 }, 
    { y: 0, opacity: 1, duration: 1, ease: "power3.out" }
)
.fromTo('.eyebrow', 
    { y: 20, opacity: 0 }, 
    { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" },
    "-=0.6"
)
.fromTo('.hero-title', 
    { y: 30, opacity: 0 }, 
    { y: 0, opacity: 1, duration: 1, ease: "power3.out" },
    "-=0.6"
)
.fromTo('.hero-subtitle', 
    { y: 20, opacity: 0 }, 
    { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" },
    "-=0.8"
)
.fromTo('.hero-actions', 
    { y: 20, opacity: 0 }, 
    { y: 0, opacity: 1, duration: 0.8, ease: "power3.out" },
    "-=0.6"
)
.fromTo('.scroll-indicator', 
    { opacity: 0 }, 
    { opacity: 0.7, duration: 1 },
    "-=0.2"
);

// Scroll Animations for Destinations
gsap.fromTo('.glass-card', 
    { y: 100, opacity: 0 },
    {
        y: 0,
        opacity: 1,
        duration: 1,
        stagger: 0.2,
        ease: "power3.out",
        scrollTrigger: {
            trigger: '.destinations-section',
            start: "top 70%",
        }
    }
);

// Parallax text effect
gsap.utils.toArray('.parallax-text').forEach(text => {
    gsap.fromTo(text, 
        { y: 100, opacity: 0 },
        {
            y: 0,
            opacity: 1,
            duration: 1.5,
            ease: "power3.out",
            scrollTrigger: {
                trigger: '.experience-section',
                start: "top 80%",
            }
        }
    );
});

// Number counter animation logic
const numberElements = document.querySelectorAll('.stat-number');
numberElements.forEach((el, index) => {
    const endValue = parseInt(el.textContent, 10);
    // Replace content manually with object property animation for robustness
    let myObj = { val: 0 };
    
    gsap.to(myObj, {
        val: endValue,
        duration: 2,
        ease: "power3.out",
        scrollTrigger: {
            trigger: '.stats-container',
            start: "top 85%",
        },
        delay: index * 0.2,
        onUpdate: function() {
            // Append a suffix if required based on index
            let text = Math.floor(myObj.val);
            if (index === 0) text += '+';
            if (index === 1) text += 'k';
            if (index === 2) text = Number(myObj.val).toFixed(1) + '/5'; // Small fix for ratings if we wanted floats, but for 5 an int works too.
            
            // Adjust to simpler format keeping original texts intact
            if(index === 0) text = `50+`;
            if(index === 1) text = `10k`;
            if(index === 2) text = `4.9/5`; // Fixing static suffixes if we just animate up to 50, 10, 5

            // Let's implement dynamic properly:
            let displayVal = Math.floor(myObj.val);
            if(endValue === 50) el.textContent = displayVal + '+';
            else if(endValue === 10) el.textContent = displayVal + 'k';
            else if(endValue === 5) el.textContent = (myObj.val).toFixed(1) + '/5';
        }
    });
});
