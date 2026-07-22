(function() {
    // Only run on the index page
    const path = window.location.pathname;
    const isIndex = path === '/' || path.endsWith('/index.html') || path === '' || path.endsWith('\\index.html');
    if (!isIndex) return;

    // Hide original header on this page
    const originalHeader = document.querySelector('.header');
    if (originalHeader) {
        originalHeader.classList.add('scratch-header-hidden');
    }

    // Inject the HTML structure
    const navHTML = `
        <button class="eraser-toggle" id="eraserToggle" title="Toggle Eraser">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width: 24px; height: 24px;">
                <path d="M20 20H7L3 16C2.5 15.5 2.5 14.5 3 14L13 4C13.5 3.5 14.5 3.5 15 4L20 9C20.5 9.5 20.5 10.5 20 11L11 20H20V20Z"/>
                <path d="M16 15L9 8"/>
            </svg>
        </button>
        <div class="eraser-hint" id="eraserHint">Scratch the surface...</div>
        
        <!-- SVG Definitions for Masking -->
        <svg width="0" height="0" style="position:absolute;">
            <defs>
                <filter id="brushBlur">
                    <feGaussianBlur stdDeviation="15" />
                </filter>
                <mask id="scratchMask">
                    <!-- Black hides the overlay (showing website underneath) -->
                    <rect width="100%" height="100%" fill="black" />
                    <!-- White reveals the overlay (drawn paths go here) -->
                    <g id="scratchPaths" filter="url(#brushBlur)"></g>
                </mask>
            </defs>
        </svg>

        <div id="scratchNavContainer">
            <div id="scratchNavOverlay">
                <button class="scratch-close" id="scratchClose">Restore</button>
                <div class="scratch-nav-content">
                    <a href="index.html" class="scratch-link">Home</a>
                    <a href="about.html" class="scratch-link">About</a>
                    <a href="services.html" class="scratch-link">Services</a>
                    <a href="work.html" class="scratch-link">Work</a>
                    <a href="contact.html" class="scratch-link">Contact</a>
                </div>
            </div>
        </div>
    `;

    document.body.insertAdjacentHTML('beforeend', navHTML);

    const container = document.getElementById('scratchNavContainer');
    const pathsGroup = document.getElementById('scratchPaths');
    const closeBtn = document.getElementById('scratchClose');
    const eraserToggle = document.getElementById('eraserToggle');
    const eraserHint = document.getElementById('eraserHint');
    
    let isDrawing = false;
    let eraserMode = false;
    let currentPath = null;
    let pathData = "";
    let hintTimeout;
    
    // Hide initially, show after loader (e.g. 2.5s)
    setTimeout(() => {
        eraserToggle.classList.add('visible');
    }, 2800);
    
    // Toggle Eraser Mode
    eraserToggle.addEventListener('click', () => {
        eraserMode = !eraserMode;
        if (eraserMode) {
            eraserToggle.classList.add('active');
            document.body.classList.add('scratch-active');
            
            // Show hint
            eraserHint.classList.add('visible');
            clearTimeout(hintTimeout);
            hintTimeout = setTimeout(() => {
                eraserHint.classList.remove('visible');
            }, 3000);
            
        } else {
            eraserToggle.classList.remove('active');
            document.body.classList.remove('scratch-active');
            
            // Hide hint
            eraserHint.classList.remove('visible');
            clearTimeout(hintTimeout);
        }
    });

    // Drawing Logic
    function startDrawing(e) {
        // Only start if eraserMode is active, and it's a left click
        // Also don't start drawing if clicking the toggle button itself or close button
        if (!eraserMode || e.button !== 0 || e.target.closest('#eraserToggle') || e.target.closest('#scratchClose')) return;
        
        // Prevent default actions like text selection
        e.preventDefault(); 
        
        isDrawing = true;
        
        // Hide hint immediately when they start drawing
        eraserHint.classList.remove('visible');
        clearTimeout(hintTimeout);
        
        // Lock the website interactions
        container.classList.add('active');
        
        // Get coordinates
        const x = e.clientX;
        const y = e.clientY;
        
        // Create a new SVG path
        currentPath = document.createElementNS("http://www.w3.org/2000/svg", "path");
        currentPath.setAttribute("fill", "none");
        currentPath.setAttribute("stroke", "white");
        currentPath.setAttribute("stroke-width", "180"); // Bigger brush size
        currentPath.setAttribute("stroke-linecap", "round");
        currentPath.setAttribute("stroke-linejoin", "round");
        
        pathData = `M ${x} ${y}`;
        currentPath.setAttribute("d", pathData);
        
        pathsGroup.appendChild(currentPath);
    }

    function draw(e) {
        if (!isDrawing || !currentPath) return;
        
        // Prevent default to stop weird scrolling/selections
        e.preventDefault();
        
        const x = e.clientX;
        const y = e.clientY;
        
        pathData += ` L ${x} ${y}`;
        
        // Performance optimization: don't update DOM on every single pixel movement,
        // requestAnimationFrame can be used, but direct update is usually fine for basic paths.
        // If it lags, we can throttle it, but modern browsers handle this well.
        currentPath.setAttribute("d", pathData);
    }

    function stopDrawing() {
        if (!isDrawing) return;
        isDrawing = false;
        currentPath = null;
    }

    // Mouse Events
    document.addEventListener('mousedown', startDrawing, {passive: false});
    document.addEventListener('mousemove', draw, {passive: false});
    document.addEventListener('mouseup', stopDrawing);
    document.addEventListener('mouseleave', stopDrawing);

    // Reset/Close Logic
    closeBtn.addEventListener('click', () => {
        // Clear all drawn paths
        pathsGroup.innerHTML = '';
        
        // Unlock website
        container.classList.remove('active');
        
        // Optionally turn off eraser mode automatically on close:
        eraserMode = false;
        eraserToggle.classList.remove('active');
        document.body.classList.remove('scratch-active');
    });

})();
