document.addEventListener('DOMContentLoaded', () => {
    // ==========================================
    // 1. GLOBAL ELEMENT SELECTION
    // ==========================================
    const splashScreen = document.querySelector('.splash-screen');
    const splashLogo = document.querySelector('.splash-logo');
    
    const modal = document.getElementById('data-privacy-modal');
    const acceptBtn = document.getElementById('accept-dpa-btn');
    const closeBtn = document.querySelector('.close-btn');
    
    const trackingForm = document.getElementById('tracking-form');
    const referenceInput = document.getElementById('reference-number');
    const statusDisplay = document.getElementById('status-display');

    // ==========================================
    // 2. SPLASH SCREEN & PRIVACY LOGIC (Robust Fix)
    // ==========================================
    
    const hasVisitedSession = sessionStorage.getItem('hasVisitedHome'); 
    const hasAcceptedDPA = localStorage.getItem('dpaAccepted');       

    // --- HELPER: Show Modal Logic ---
    function tryShowModal() {
        // Only show if user has NOT accepted DPA yet
        if (!hasAcceptedDPA && modal) {
            modal.style.display = 'flex';
        }
    }

    // --- SCENARIO A: First Visit in Session (Show Splash) ---
    if (!hasVisitedSession) {
        if (splashScreen && splashLogo) {
            // 1. Force Visible
            splashScreen.style.display = 'flex'; 
            
            // 2. Handle Animation End
            splashLogo.addEventListener('animationend', () => {
                splashScreen.classList.add('fade-out-container');
                setTimeout(() => {
                    splashScreen.remove();
                    tryShowModal(); // Show modal AFTER animation
                }, 500);
            });

            // 3. Fallback Safety (In case animation event fails to fire)
            // This is crucial! Sometimes animationend is missed by the browser if tab is backgrounded.
            setTimeout(() => {
                if (document.body.contains(splashScreen)) {
                    splashScreen.classList.add('fade-out-container');
                    setTimeout(() => {
                        splashScreen.remove();
                        tryShowModal();
                    }, 500);
                }
            }, 3000); // 2.5s animation + 0.5s buffer
            
            sessionStorage.setItem('hasVisitedHome', 'true');
        } else {
            // If splash elements are missing for some reason, just show modal
            tryShowModal();
        }
    } 
    // --- SCENARIO B: Returning User (No Splash) ---
    else {
        if (splashScreen) splashScreen.remove(); 
        // Immediate check without waiting
        tryShowModal();
    }

    // --- Modal Button Logic ---
    if (acceptBtn) {
        acceptBtn.onclick = () => {
            localStorage.setItem('dpaAccepted', 'true');
            if (modal) modal.style.display = 'none';
        };
    }

    if (closeBtn) {
        closeBtn.onclick = () => {
            if (modal) modal.style.display = 'none';
        };
    }

    // ==========================================
    // 3. APPLICATION TRACKING LOGIC
    // ==========================================
    if (trackingForm) {
        trackingForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            if (!referenceInput.value) return;

            const refNo = referenceInput.value.trim().toUpperCase();
            
            statusDisplay.innerHTML = 'Checking status...';
            statusDisplay.style.backgroundColor = '#fff3cd'; 
            statusDisplay.style.display = 'block'; 
            statusDisplay.style.color = '#333';

            // Ensure this points to your actual running backend
            const trackEndpoint = `http://localhost:8080/api/track/${refNo}`; 

            try {
                const response = await fetch(trackEndpoint);
                
                if (response.status === 404) {
                    statusDisplay.innerHTML = `❌ Reference number <strong>${refNo}</strong> not found.`;
                    statusDisplay.style.backgroundColor = '#f8d7da'; 
                    statusDisplay.style.color = '#721c24';
                    return;
                }

                if (!response.ok) {
                    throw new Error(`Server error: ${response.status}`);
                }

                const data = await response.json();
                const status = data.status || 'Pending'; 
                let statusText = `✅ Status for <strong>${refNo}</strong>: <br><h3>${status}</h3>`;
                let bgColor = '#d4edda'; 

                if (status === 'Ready for Pickup') {
                    statusText += `<p>Your certificate is ready at the Barangay Hall!</p>`;
                    bgColor = '#c3e6cb';
                } else if (status === 'Pending' || status === 'Processing') {
                     statusText += `<p>Your application is currently being reviewed.</p>`;
                     bgColor = '#fff3cd'; 
                } else if (status === 'Rejected') {
                    statusText += `<p>Please contact the barangay for details.</p>`;
                    bgColor = '#f8d7da'; 
                }

                statusDisplay.innerHTML = statusText;
                statusDisplay.style.backgroundColor = bgColor;

            } catch (error) {
                console.error('Tracking Error:', error);
                statusDisplay.innerHTML = '⚠️ System Error. Is the server running?';
                statusDisplay.style.backgroundColor = '#e2e3e5'; 
            }
        });
    }
});