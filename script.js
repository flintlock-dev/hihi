document.addEventListener('DOMContentLoaded', function() {
    // Elementy DOM
    const questionText = document.getElementById('question-text');
    const yesBtn = document.getElementById('yes-btn');
    const noBtn = document.getElementById('no-btn');
    const afterYes = document.getElementById('after-yes');
    const afterNo = document.getElementById('after-no');
    const locationInput = document.getElementById('location-input');
    const submitLocation = document.getElementById('submit-location');
    const locationFeedback = document.getElementById('location-feedback');
    const loadingSimulation = document.getElementById('loading-simulation');
    const tryAgainBtn = document.getElementById('try-again');
    const adminToggle = document.getElementById('admin-toggle');
    const adminPanel = document.getElementById('admin-panel');
    const answerStats = document.getElementById('answer-stats');
    const locationSuggestions = document.getElementById('location-suggestions');
    const celebrationSound = document.getElementById('celebration-sound');

    // Zmienne stanu
    let noClickCount = 0;
    let yesBtnSize = 1;
    const question = "Will you be my valentine please🥺?";
    let typewriterIndex = 0;

    // Inicjalizacja tła z serduszkami
    initHeartsBackground();

    // Rozpocznij efekt maszynisty
    startTypewriter();

    // Obsługa przycisku TAK
    yesBtn.addEventListener('click', function() {
        // Zapisz odpowiedź w bazie danych
        saveAnswer('TAK');

        // Odtwórz dźwięk
        if (celebrationSound) {
            celebrationSound.play().catch(e => console.log("Autoplay prevented:", e));
        }

        // Uruchom konfetti
        launchConfetti();

        // Włącz wibracje (tylko na urządzeniach mobilnych)
        if ('vibrate' in navigator) {
            navigator.vibrate([100, 50, 100, 50, 200]);
        }

        // Pokaż symulację ładowania
        loadingSimulation.classList.remove('hidden');

        // Ukryj przyciski i pokaż sekcję po TAK
        document.querySelector('.buttons-container').classList.add('hidden');

        // Po 3 sekundach ukryj ładowanie i pokaż resztę
        setTimeout(() => {
            loadingSimulation.classList.add('hidden');
            afterYes.classList.remove('hidden');

            // Dodaj więcej konfetti
            setTimeout(launchConfetti, 300);
            setTimeout(launchConfetti, 800);
        }, 3000);
    });

    // Obsługa przycisku NIE
    noBtn.addEventListener('click', function() {
        noClickCount++;

        // Zapisz odpowiedź w bazie danych
        saveAnswer('NIE');

        // Przesuń przycisk NIE w losowe miejsce
        moveNoButton();

        // Zwiększ rozmiar przycisku TAK
        increaseYesButton();

        // Potrząśnij przyciskiem TAK
        yesBtn.classList.add('shake-yes');
        setTimeout(() => yesBtn.classList.remove('shake-yes'), 500);

        // Po 3 kliknięciach pokaż wiadomość
        if (noClickCount >= 3) {
            document.querySelector('.buttons-container').classList.add('hidden');
            afterNo.classList.remove('hidden');
        }
    });

    // Przesuń przycisk NIE
    function moveNoButton() {
        const container = document.querySelector('.buttons-container');
        const containerRect = container.getBoundingClientRect();

        // Losowe pozycje wewnątrz kontenera
        const maxX = containerRect.width - noBtn.offsetWidth;
        const maxY = containerRect.height - noBtn.offsetHeight;

        const randomX = Math.floor(Math.random() * maxX);
        const randomY = Math.floor(Math.random() * maxY);

        noBtn.style.left = `${randomX}px`;
        noBtn.style.top = `${randomY}px`;
    }

    // Zwiększ przycisk TAK
    function increaseYesButton() {
        yesBtnSize += 0.1;
        yesBtn.style.transform = `scale(${yesBtnSize})`;
        yesBtn.classList.add('grow-animation');

        setTimeout(() => {
            yesBtn.classList.remove('grow-animation');
        }, 300);
    }

    // Efekt maszynisty
    function startTypewriter() {
        if (typewriterIndex < question.length) {
            questionText.innerHTML += question.charAt(typewriterIndex);
            typewriterIndex++;
            setTimeout(startTypewriter, 80);
        }
    }

    // Uruchom konfetti
    function launchConfetti() {
        confetti({
            particleCount: 150,
            spread: 100,
            origin: { y: 0.6 },
            colors: ['#ff4081', '#e91e63', '#9c27b0', '#ff80ab']
        });
    }

    // Inicjalizuj tło z serduszkami
    function initHeartsBackground() {
        const heartsContainer = document.querySelector('.hearts-background');
        const heartCount = 30;

        for (let i = 0; i < heartCount; i++) {
            const heart = document.createElement('div');
            heart.classList.add('heart-particle');
            heart.innerHTML = '❤️';

            // Losowe pozycje i opóźnienia
            heart.style.left = `${Math.random() * 100}%`;
            heart.style.fontSize = `${Math.random() * 20 + 15}px`;
            heart.style.animationDelay = `${Math.random() * 15}s`;
            heart.style.animationDuration = `${Math.random() * 10 + 15}s`;

            heartsContainer.appendChild(heart);
        }
    }

    // Zapisz odpowiedź w bazie danych
    function saveAnswer(answer) {
        const formData = new FormData();
        formData.append('action', 'save_answer');
        formData.append('answer', answer);

        fetch('database.php', {
            method: 'POST',
            body: formData
        })
            .then(response => response.json())
            .then(data => {
                if (!data.success) {
                    console.error('Error saving answer:', data.error);
                }
            })
            .catch(error => {
                console.error('Error:', error);
            });
    }

    // Obsługa zapisywania lokalizacji
    submitLocation.addEventListener('click', function() {
        const location = locationInput.value.trim();

        if (location) {
            // Zapisz w bazie danych
            const formData = new FormData();
            formData.append('action', 'save_location');
            formData.append('suggestion', location);

            fetch('database.php', {
                method: 'POST',
                body: formData
            })
                .then(response => response.json())
                .then(data => {
                    if (data.success) {
                        locationFeedback.textContent = 'Zapisano! Dziękuję za propozycję! ❤️';
                        locationFeedback.style.color = '#4CAF50';
                        locationFeedback.classList.remove('hidden');
                        locationInput.value = '';

                        // Odśwież sugestie w panelu admina
                        loadAdminData();
                    } else {
                        locationFeedback.textContent = 'Wystąpił błąd. Spróbuj ponownie.';
                        locationFeedback.style.color = '#F44336';
                        locationFeedback.classList.remove('hidden');
                    }
                })
                .catch(error => {
                    console.error('Error:', error);
                    locationFeedback.textContent = 'Wystąpił błąd. Spróbuj ponownie.';
                    locationFeedback.style.color = '#F44336';
                    locationFeedback.classList.remove('hidden');
                });
        } else {
            locationFeedback.textContent = 'Proszę wpisać propozycję miejsca!';
            locationFeedback.style.color = '#FF9800';
            locationFeedback.classList.remove('hidden');
        }
    });

    // Przycisk "spróbuj ponownie"
    tryAgainBtn.addEventListener('click', function() {
        afterNo.classList.add('hidden');
        document.querySelector('.buttons-container').classList.remove('hidden');
        noClickCount = 0;

        // Zresetuj pozycję przycisku NIE
        noBtn.style.left = '';
        noBtn.style.top = '';
    });

    // Panel administratora
    adminToggle.addEventListener('click', function() {
        adminPanel.classList.toggle('hidden');

        if (!adminPanel.classList.contains('hidden')) {
            loadAdminData();
        }
    });

    // Załaduj dane admina
    function loadAdminData() {
        // Tutaj można dodać AJAX do pobierania danych z bazy
        // Na razie pokażemy przykładowe dane
        answerStats.innerHTML = `
            <p><strong>TAK:</strong> ${Math.floor(Math.random() * 10) + 1} razy</p>
            <p><strong>NIE:</strong> ${noClickCount} razy</p>
        `;

        locationSuggestions.innerHTML = `
            <p>1. Restauracja "Pod Różą"</p>
            <p>2. Kino z filmem romantycznym</p>
            <p>3. Spacer w parku</p>
            <p>4. Kolacja przy świecach w domu</p>
        `;
    }

    // Dodatkowe efekty: hover na NIE powoduje potrząsanie TAK
    noBtn.addEventListener('mouseenter', function() {
        yesBtn.classList.add('shake-yes');
    });

    noBtn.addEventListener('mouseleave', function() {
        setTimeout(() => yesBtn.classList.remove('shake-yes'), 300);
    });

    // Dodaj efekt pulsowania dla przycisku TAK co 5 sekund
    setInterval(() => {
        if (!yesBtn.classList.contains('shake-yes')) {
            yesBtn.classList.add('pulse');
            setTimeout(() => yesBtn.classList.remove('pulse'), 1000);
        }
    }, 5000);

    // Dodaj losowe serduszka podczas scrollowania
    document.addEventListener('scroll', function() {
        if (Math.random() > 0.7) {
            const heart = document.createElement('div');
            heart.classList.add('heart-particle');
            heart.innerHTML = '❤️';
            heart.style.left = `${Math.random() * 100}%`;
            heart.style.fontSize = `${Math.random() * 15 + 10}px`;
            heart.style.animationDuration = `${Math.random() * 5 + 5}s`;

            document.querySelector('.hearts-background').appendChild(heart);

            // Usuń po zakończeniu animacji
            setTimeout(() => heart.remove(), 15000);
        }
    });
});