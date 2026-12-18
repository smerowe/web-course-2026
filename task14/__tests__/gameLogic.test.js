const {
    countBullsAndCows,
    validateInput,
    pluralize,
    generateSecretNumber
} = require('../gameLogic');

describe('countBullsAndCows', () => {
    test('обычный случай: 2 быка и 1 корова', () => {
        const result = countBullsAndCows([1, 2, 3, 4], [1, 2, 4, 5]);
        expect(result).toEqual({ bulls: 2, cows: 1 });
    });

    test('краевой случай: полное совпадение (4 быка, 0 коров)', () => {
        const result = countBullsAndCows([1, 2, 3, 4], [1, 2, 3, 4]);
        expect(result).toEqual({ bulls: 4, cows: 0 });
    });

    test('случай без совпадений (0 быков, 0 коров)', () => {
        const result = countBullsAndCows([1, 2, 3, 4], [5, 6, 7, 8]);
        expect(result).toEqual({ bulls: 0, cows: 0 });
    });

    test('только коровы (0 быков, 4 коровы)', () => {
        const result = countBullsAndCows([1, 2, 3, 4], [4, 3, 2, 1]);
        expect(result).toEqual({ bulls: 0, cows: 4 });
    });

    test('1 бык и 2 коровы', () => {
        const result = countBullsAndCows([1, 2, 3, 4], [1, 4, 2, 9]);
        expect(result).toEqual({ bulls: 1, cows: 2 });
    });
});

describe('validateInput', () => {
    test('корректный ввод возвращает null', () => {
        expect(validateInput('1234')).toBeNull();
    });

    test('некорректный: меньше 4 цифр', () => {
        expect(validateInput('123')).toBe('Введите ровно 4 цифры (без букв и символов).');
    });

    test('некорректный: больше 4 цифр', () => {
        expect(validateInput('12345')).toBe('Введите ровно 4 цифры (без букв и символов).');
    });

    test('некорректный: буквы', () => {
        expect(validateInput('12ab')).toBe('Введите ровно 4 цифры (без букв и символов).');
    });

    test('некорректный: повторяющиеся цифры', () => {
        expect(validateInput('1123')).toBe('Все цифры должны быть разными.');
    });

    test('некорректный: пустая строка', () => {
        expect(validateInput('')).toBe('Введите ровно 4 цифры (без букв и символов).');
    });
});

describe('pluralize', () => {
    test('1 бык', () => {
        expect(pluralize(1, 'бык', 'быка', 'быков')).toBe('бык');
    });

    test('2 быка', () => {
        expect(pluralize(2, 'бык', 'быка', 'быков')).toBe('быка');
    });

    test('5 быков', () => {
        expect(pluralize(5, 'бык', 'быка', 'быков')).toBe('быков');
    });

    test('11 быков (исключение 11-19)', () => {
        expect(pluralize(11, 'бык', 'быка', 'быков')).toBe('быков');
    });

    test('21 бык', () => {
        expect(pluralize(21, 'бык', 'быка', 'быков')).toBe('бык');
    });

    test('111 быков', () => {
        expect(pluralize(111, 'бык', 'быка', 'быков')).toBe('быков');
    });
});

describe('generateSecretNumber', () => {
    test('возвращает массив из 4 элементов', () => {
        const result = generateSecretNumber();
        expect(result).toHaveLength(4);
    });

    test('все цифры разные', () => {
        const result = generateSecretNumber();
        const unique = new Set(result);
        expect(unique.size).toBe(4);
    });

    test('все цифры в диапазоне 0-9', () => {
        const result = generateSecretNumber();
        result.forEach(d => {
            expect(d).toBeGreaterThanOrEqual(0);
            expect(d).toBeLessThanOrEqual(9);
            expect(Number.isInteger(d)).toBe(true);
        });
    });
});