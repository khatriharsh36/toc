
// Regex patterns used to validate each field
const patterns = {
    orderId:     /^ORD-\d{5}$/,
    email:       /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/,
    rating:      /^[1-5]$/,
    url:         /^https?:\/\/[\w.-]+(\/[\w.\/?%&=-]*)?$/,
    phone:       /^[6-9]\d{9}$/,
    category:    /^[A-Za-z\s]{3,20}$/,
    reviewTitle: /^[A-Za-z0-9\s]{5,50}$/,
    reviewText:  /^[a-zA-Z0-9\s.,!?'-]{10,500}$/
};
// Keyword lists that drive sentiment scoring
const sentimentKeywords = {
    positive: [
        'excellent', 'amazing', 'great', 'awesome', 'fantastic', 'wonderful',
        'love', 'loved', 'perfect', 'best', 'good', 'nice', 'happy', 'satisfied',
        'recommend', 'quality', 'fast', 'beautiful', 'comfortable', 'worth'
    ],
    negative: [
        'bad', 'terrible', 'worst', 'poor', 'awful', 'hate', 'disappointed',
        'waste', 'useless', 'broken', 'defective', 'cheap', 'slow', 'damaged',
        'fake', 'fraud', 'scam', 'horrible', 'disgusting', 'pathetic'
    ],
    neutral: [
        'okay', 'average', 'normal', 'fine', 'decent', 'acceptable', 'fair'
    ]
};

// Grab the form and all its inputs once
const form             = document.getElementById('reviewForm');
const inputs           = form.querySelectorAll('input, textarea');
const reviewTextArea   = document.getElementById('reviewText');
const charCountDisplay = document.getElementById('charCount');

// Live validation — runs as the user types
inputs.forEach(input => {
    input.addEventListener('input', () => {
        validateField(input);

        if (input.id === 'reviewText') {
            charCountDisplay.textContent = input.value.length;
        }
    });

    input.addEventListener('blur', () => {
        validateField(input);
    });
});


// Validates a single field against its pattern
function validateField(field) {
    const pattern = patterns[field.id];

    if (!pattern) return true;

    if (pattern.test(field.value.trim())) {
        field.classList.remove('is-invalid');
        field.classList.add('is-valid');
        return true;
    } else {
        field.classList.remove('is-valid');
        field.classList.add('is-invalid');
        return false;
    }
}


// Works out the overall sentiment of a review
function analyzeSentiment(text) {
    const lowerText = text.toLowerCase();
    const words     = lowerText.split(/\s+/);

    let positiveCount = 0;
    let negativeCount = 0;
    let neutralCount  = 0;

    words.forEach(word => {
        if (sentimentKeywords.positive.some(pos => word.includes(pos))) positiveCount++;
        if (sentimentKeywords.negative.some(neg => word.includes(neg))) negativeCount++;
        if (sentimentKeywords.neutral.some(neu  => word.includes(neu))) neutralCount++;
    });

    const total = positiveCount + negativeCount + neutralCount || 1;

    const positivePercent = Math.round((positiveCount / total) * 100);
    const negativePercent = Math.round((negativeCount / total) * 100);
    const neutralPercent  = Math.round((neutralCount  / total) * 100);

    let sentiment   = 'Balanced';
    let icon        = '😐';
    let description = 'Tone sits in the middle — no strong swing toward praise or frustration in the words we spotted.';
    let bgClass     = 'bg-secondary';

    if (positiveCount > negativeCount && positiveCount > neutralCount) {
        sentiment   = 'Mostly upbeat';
        icon        = '😊';
        description = 'Your wording leans positive — it reads like a genuinely good experience.';
        bgClass     = 'bg-success';
    } else if (negativeCount > positiveCount && negativeCount > neutralCount) {
        sentiment   = 'Mostly critical';
        icon        = '😞';
        description = 'Language tilts toward frustration or disappointment — worth reading closely for what to fix.';
        bgClass     = 'bg-danger';
    }

    return { sentiment, icon, description, bgClass, positivePercent, negativePercent, neutralPercent };
}

// Finds which sentiment keywords appear in the text
function extractKeywords(text) {
    const lowerText   = text.toLowerCase();
    const allKeywords = [
        ...sentimentKeywords.positive,
        ...sentimentKeywords.negative,
        ...sentimentKeywords.neutral
    ];

    const found = [];
    allKeywords.forEach(keyword => {
        if (lowerText.includes(keyword) && !found.includes(keyword)) {
            found.push(keyword);
        }
    });

    return found;
}

// Renders the sentiment card and keywords
function displaySentimentAnalysis(reviewText) {
    const analysis = analyzeSentiment(reviewText);
    const keywords = extractKeywords(reviewText);

    // --- Sentiment card ---
    document.getElementById('sentimentCard').classList.remove('d-none');

    const sentimentDisplay = document.getElementById('sentimentDisplay');
    sentimentDisplay.className = `sentiment-result text-center p-4 rounded mb-3 ${analysis.bgClass} text-white`;

    document.getElementById('sentimentIcon').textContent        = analysis.icon;
    document.getElementById('sentimentLabel').textContent       = analysis.sentiment;
    document.getElementById('sentimentDescription').textContent = analysis.description;

    document.getElementById('positiveScore').textContent = `${analysis.positivePercent}%`;
    document.getElementById('positiveBar').style.width   = `${analysis.positivePercent}%`;

    document.getElementById('neutralScore').textContent  = `${analysis.neutralPercent}%`;
    document.getElementById('neutralBar').style.width    = `${analysis.neutralPercent}%`;

    document.getElementById('negativeScore').textContent = `${analysis.negativePercent}%`;
    document.getElementById('negativeBar').style.width   = `${analysis.negativePercent}%`;

    // --- Keywords card ---
    if (keywords.length > 0) {
        document.getElementById('keywordCard').classList.remove('d-none');
        document.getElementById('keywordTags').innerHTML = keywords
            .map(kw => `<span class="badge bg-primary">${kw}</span>`)
            .join('');
    }
}


// Form submission handler
form.addEventListener('submit', e => {
    e.preventDefault();

    let isFormValid = true;

    inputs.forEach(input => {
        if (!validateField(input)) isFormValid = false;
    });

    if (isFormValid) {
        const reviewText = document.getElementById('reviewText').value;

        displaySentimentAnalysis(reviewText);

        document.getElementById('successMessage').classList.remove('d-none');

        document.getElementById('sentimentCard').scrollIntoView({
            behavior: 'smooth',
            block:    'start'
        });

        setTimeout(() => {
            form.reset();
            inputs.forEach(input => input.classList.remove('is-valid', 'is-invalid'));
            charCountDisplay.textContent = '0';
        }, 3000);

    } else {
        const firstInvalid = form.querySelector('.is-invalid');
        if (firstInvalid) {
            firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
            firstInvalid.focus();
        }
    }
});


// Hide results whenever the review text is cleared
reviewTextArea.addEventListener('input', () => {
    if (reviewTextArea.value.length === 0) {
        document.getElementById('sentimentCard').classList.add('d-none');
        document.getElementById('keywordCard').classList.add('d-none');
        document.getElementById('successMessage').classList.add('d-none');
    }
});