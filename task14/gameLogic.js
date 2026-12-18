function generateSecretNumber() {
    const digits = [];
    while (digits.length < 4) {
        const d = Math.floor(Math.random() * 10);
        if (!digits.includes(d)) {
            digits.push(d);
        }
    }
    return digits;
}

function validateInput(value) {
    if (!/^\d{4}$/.test(value)) {
        return 'Введите ровно 4 цифры (без букв и символов).';
    }
    const unique = new Set(value.split(''));
    if (unique.size !== 4) {
        return 'Все цифры должны быть разными.';
    }
    return null;
}

function countBullsAndCows(guess, secret) {
    let bulls = 0;
    let cows = 0;
    for (let i = 0; i < 4; i++) {
        if (guess[i] === secret[i]) {
            bulls++;
        } else if (secret.includes(guess[i])) {
            cows++;
        }
    }
    return { bulls, cows };
}

function pluralize(n, one, few, many) {
    const lastTwo = n % 100;
    const lastOne = n % 10;
    if (lastTwo >= 11 && lastTwo <= 19) return many;
    if (lastOne === 1) return one;
    if (lastOne >= 2 && lastOne <= 4) return few;
    return many;
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        generateSecretNumber,
        validateInput,
        countBullsAndCows,
        pluralize
    };
}