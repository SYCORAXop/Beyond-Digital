// 10. Dynamic Random Theme Transition (Living Colors)
(function() {
    let currentTheme = {
        h: 211, s: 100, l: 50,     // base blue
        dh: 211, ds: 0, dl: 2,     // dark
        gh: 211, gs: 0, gl: 13,    // grey
        lh: 211, ls: 0, ll: 96,    // light
        tmh: 211, tms: 0, tml: 83  // text-muted
    };
    
    let targetTheme = null;
    let waitBeforeTransition = true;
    
    // Safely extract only the numeric properties to avoid GSAP's circular references (_gsap)
    const cleanState = (obj) => {
        if (!obj) return null;
        const clean = {};
        for (const key in obj) {
            if (typeof obj[key] === 'number') clean[key] = obj[key];
        }
        return clean;
    };

    const applyTheme = (theme) => {
        const root = document.documentElement;
        if (!root) return;
        const wrapH = (h) => ((h % 360) + 360) % 360;
        
        // Base colors
        root.style.setProperty('--c-blue', `hsl(${wrapH(theme.h)}, ${theme.s}%, ${theme.l}%)`);
        root.style.setProperty('--c-blue-dark', `hsl(${wrapH(theme.h)}, ${theme.s}%, ${Math.max(0, theme.l - 15)}%)`);
        root.style.setProperty('--c-dark', `hsl(${wrapH(theme.dh)}, ${theme.ds}%, ${theme.dl}%)`);
        root.style.setProperty('--c-grey', `hsl(${wrapH(theme.gh)}, ${theme.gs}%, ${theme.gl}%)`);
        root.style.setProperty('--c-light', `hsl(${wrapH(theme.lh)}, ${theme.ls}%, ${theme.ll}%)`);
        root.style.setProperty('--c-text-muted', `hsl(${wrapH(theme.tmh)}, ${theme.tms}%, ${theme.tml}%)`);

        // Extended accent colors
        root.style.setProperty('--beyond-blue', `hsl(${wrapH(theme.h)}, ${theme.s}%, ${theme.l}%)`);
        root.style.setProperty('--beyond-blue-light', `hsl(${wrapH(theme.h)}, ${theme.s}%, ${Math.min(100, theme.l + 10)}%)`);
        root.style.setProperty('--beyond-blue-dark', `hsl(${wrapH(theme.h)}, ${theme.s}%, ${Math.max(0, theme.l - 15)}%)`);
        root.style.setProperty('--beyond-warm', `hsl(${wrapH(theme.h + 30)}, ${theme.s}%, ${theme.l}%)`);
        
        // Background colors
        root.style.setProperty('--beyond-deep', `hsl(${wrapH(theme.dh)}, ${theme.ds}%, ${Math.max(0, theme.dl - 1)}%)`);
        root.style.setProperty('--bg-white', `hsl(${wrapH(theme.dh)}, ${theme.ds}%, ${theme.dl}%)`);
        root.style.setProperty('--bg-warm-white', `hsl(${wrapH(theme.dh)}, ${theme.ds}%, ${theme.dl + 2}%)`);
        root.style.setProperty('--beyond-charcoal', `hsl(${wrapH(theme.gh)}, ${theme.gs}%, ${theme.gl}%)`);
        root.style.setProperty('--bg-cream', `hsl(${wrapH(theme.gh)}, ${theme.gs}%, ${theme.gl + 3}%)`);
        root.style.setProperty('--beyond-slate', `hsl(${wrapH(theme.gh)}, ${theme.gs}%, ${theme.gl + 10}%)`);
        root.style.setProperty('--bg-tinted', `hsl(${wrapH(theme.h)}, 100%, 10%)`);
        root.style.setProperty('--bg-coral-soft', `hsl(${wrapH(theme.h - 15)}, 80%, 15%)`);
        root.style.setProperty('--bg-light', `hsl(${wrapH(theme.lh)}, ${theme.ls}%, ${theme.ll}%)`);

        // Text colors
        root.style.setProperty('--text-blue', `hsl(${wrapH(theme.h)}, ${theme.s}%, ${theme.l}%)`);
        root.style.setProperty('--text-primary', `hsl(${wrapH(theme.lh)}, ${theme.ls}%, ${theme.ll}%)`);
        root.style.setProperty('--text-secondary', `hsl(${wrapH(theme.tmh)}, ${theme.tms}%, ${theme.tml}%)`);
        root.style.setProperty('--text-tertiary', `hsl(${wrapH(theme.tmh)}, ${theme.tms}%, ${Math.max(0, theme.tml - 15)}%)`);
        root.style.setProperty('--text-inverse', `hsl(${wrapH(theme.dh)}, ${theme.ds}%, ${theme.dl}%)`);
    };

    // Immediately execute parameter parsing to prevent FOUC
    const urlParams = new URLSearchParams(window.location.search);
    const tParam = urlParams.get('t');
    
    // DELIBERATELY REMOVED isReload logic. It was likely falsely triggering on Live Server navigation
    // and intentionally deleting the sessionStorage, causing the reset to default blue.

    if (tParam) {
        try {
            const state = JSON.parse(atob(tParam));
            currentTheme = state.currentTheme || state;
            
            // To fix Zeno's paradox, we ONLY continue the targetTheme if we're not fully passing the GSAP timeline.
            // But since we can't sync the timeline exactly, passing targetTheme causes a 15 second slow-down 
            // for the remaining tiny distance! So we simply CLEAR targetTheme on every page load.
            // This forces it to smoothly pick a NEW target color starting exactly from where we left off.
            targetTheme = null; 
            
            waitBeforeTransition = false;
            applyTheme(currentTheme);
            
            // Clean URL
            const newUrl = window.location.pathname + window.location.hash;
            window.history.replaceState({}, '', newUrl);
        } catch(e) {}
    } else {
        try {
            // Using localStorage as a fallback in case sessionStorage is dropping out
            const saved = localStorage.getItem('beyond_theme') || sessionStorage.getItem('beyond_theme');
            if (saved) {
                const state = JSON.parse(saved);
                currentTheme = state.currentTheme || state;
                
                // Clear targetTheme to prevent Zeno's Paradox (infinite slowdown)
                targetTheme = null; 
                
                waitBeforeTransition = false;
                applyTheme(currentTheme);
            }
        } catch(e) {}
    }

    // Wait for DOM to attach events and start GSAP
    document.addEventListener('DOMContentLoaded', () => {
        
        // Attach to hover, mousedown, and touchstart to guarantee URL state handoff
        const events = ['mouseover', 'mousedown', 'touchstart'];
        events.forEach(eventType => {
            document.addEventListener(eventType, (e) => {
                const link = e.target.closest('a');
                if (link && link.href) {
                    try {
                        const url = new URL(link.href, window.location.href);
                        if (url.pathname === window.location.pathname || url.protocol === 'mailto:' || url.protocol === 'tel:') return;
                        
                        // Treat as internal if same origin, OR both are file:// protocols
                        const isInternal = (url.origin === window.location.origin) || (url.protocol === 'file:' && window.location.protocol === 'file:');
                        
                        if (isInternal) {
                            const state = { 
                                currentTheme: cleanState(currentTheme), 
                                targetTheme: cleanState(targetTheme) 
                            };
                            url.searchParams.set('t', btoa(JSON.stringify(state)));
                            link.href = url.toString();
                        }
                    } catch(err) {}
                }
            }, { passive: true });
        });

        function startThemeTransitions() {
            function shiftToNextTheme() {
                if (!targetTheme) {
                    let targetH = Math.floor(Math.random() * 360);
                    let currentNormalizedH = ((currentTheme.h % 360) + 360) % 360;
                    let diffH = targetH - currentNormalizedH;
                    if (diffH > 180) diffH -= 360;
                    else if (diffH < -180) diffH += 360;
                    
                    let targetH_actual = currentTheme.h + diffH;
                    let bgTargetH = targetH_actual + (Math.random() > 0.5 ? 0 : 180 + (Math.random() * 40 - 20));
                    
                    targetTheme = {
                        h: targetH_actual, 
                        s: 70 + Math.random() * 30, 
                        l: 50 + Math.random() * 10,
                        dh: bgTargetH, ds: 8 + Math.random() * 15, dl: 1 + Math.random() * 4,
                        gh: bgTargetH, gs: 8 + Math.random() * 15, gl: 8 + Math.random() * 6,
                        lh: targetH_actual, ls: 10 + Math.random() * 20, ll: 94 + Math.random() * 4,
                        tmh: targetH_actual, tms: 10 + Math.random() * 15, tml: 75 + Math.random() * 10
                    };
                }

                if (window.gsap) {
                    gsap.to(currentTheme, {
                        ...targetTheme,
                        duration: 15 + Math.random() * 10, 
                        ease: "none", 
                        onUpdate: () => {
                            applyTheme(currentTheme);
                            // Store in both just to be absolutely bulletproof
                            try { 
                                const state = JSON.stringify({ 
                                    currentTheme: cleanState(currentTheme), 
                                    targetTheme: cleanState(targetTheme) 
                                });
                                sessionStorage.setItem('beyond_theme', state); 
                                localStorage.setItem('beyond_theme', state);
                            } catch(e) {}
                        },
                        onComplete: () => {
                            targetTheme = null;
                            shiftToNextTheme();
                        }
                    });
                }
            }
            shiftToNextTheme();
        }

        const initAnimation = () => {
            if (window.gsap) {
                startThemeTransitions();
            } else {
                setTimeout(initAnimation, 200);
            }
        };

        if (waitBeforeTransition) {
            setTimeout(initAnimation, 5000);
        } else {
            initAnimation();
        }
    });
})();
