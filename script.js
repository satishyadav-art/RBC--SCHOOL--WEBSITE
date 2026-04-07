// DOM Content Loaded
document.addEventListener('DOMContentLoaded', () => {
    
    // --- 1. Mobile Menu Toggle ---
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('active');
    });

    // Close menu when a link is clicked
    document.querySelectorAll('.nav-links a').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navLinks.classList.remove('active');
        });
    });

    // --- 2. Sticky Navbar & Scroll Effects ---
    const navbar = document.querySelector('.navbar');
    
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // --- 3. Intersection Observer for Scroll Animations ---
    const faders = document.querySelectorAll('.fade-in, .fade-in-up, .fade-in-left, .fade-in-right');
    
    const appearOptions = {
        threshold: 0.15,
        rootMargin: "0px 0px -50px 0px"
    };

    const appearOnScroll = new IntersectionObserver(function(entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                return;
            } else {
                entry.target.classList.add('appear');
                observer.unobserve(entry.target); // Stop observing once it has appeared
            }
        });
    }, appearOptions);

    faders.forEach(fader => {
        appearOnScroll.observe(fader);
    });

    // --- 4. Dynamic Background Slider ---
    fetch('/config')
        .then(res => res.json())
        .then(data => {
            const heroSection = document.querySelector('.hero');
            const images = data.images;
            let currentIndex = 0;
            if (images && images.length > 0) {
                // Preload the images
                images.forEach(src => { const img = new Image(); img.src = src; });
                
                setInterval(() => {
                    currentIndex = (currentIndex + 1) % images.length;
                    heroSection.style.backgroundImage = `url('${images[currentIndex]}')`;
                }, 5000); // Change image every 5 seconds
            }
        }).catch(err => console.log('Static mode or slider fetch failed'));

    // --- 5. Handle Admissions Form ---
    const form = document.querySelector('.admissions-form');
    if (form) {
        form.addEventListener('submit', function(e) {
            e.preventDefault();
            const btn = form.querySelector('.btn-submit');
            const originalText = btn.innerText;
            btn.innerText = 'Submitting...';

            const payload = {
                name: form.querySelector('#name').value,
                class: form.querySelector('#class').value,
                aadhar: form.querySelector('#aadhar').value,
                mobile: form.querySelector('#mobile').value
            };

            fetch('/apply', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            }).then(res => res.json())
              .then(data => {
                  if (data.success) {
                      form.innerHTML = '<h3 style="color:white; text-align:center;">Thank you! Your application has been received.</h3>';
                  } else {
                      alert('Error: ' + data.error);
                      btn.innerText = originalText;
                  }
              }).catch(err => {
                  alert('Network Error occurred.');
                  btn.innerText = originalText;
              });
        });
    }
});
