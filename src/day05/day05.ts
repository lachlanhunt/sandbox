export const appendDigit = (digit: number) => (current: number) => current * 10 + digit;
export const multiplyBy = (factor: number) => (current: number) => current * factor;
export const divideBy = (divisor: number) => (current: number) => Math.floor(current / divisor);
export const convertDigits = (from: number, to: number) => (current: number) => {
    const str = current.toString();
    const converted = str
        .split("")
        .map(Number)
        .map((digit) => (digit === from ? to : digit));
    return Number.parseInt(converted.join(""), 10);
};
export const toOctal = () => (current: number) => Number.parseInt(current.toString(8), 10);
export const removeDigit = () => (current: number) => Math.floor(current / 10);

export const parseButton = (button: string) => {
    const buttonLabel = button.slice(1, -1);
    if (buttonLabel.startsWith("*")) {
        return multiplyBy(Number(buttonLabel.slice(1)));
    }
    if (buttonLabel.startsWith("/")) {
        return divideBy(Number(buttonLabel.slice(1)));
    }
    if (buttonLabel.includes("->")) {
        const [from, to] = buttonLabel.split("->").map(Number);
        return convertDigits(from, to);
    }
    if (buttonLabel === "oct") {
        return toOctal();
    }
    if (buttonLabel === "bksp") {
        return removeDigit();
    }
    return appendDigit(Number(buttonLabel));
};

export const parseButtons = (line: string) => {
    const buttons = line.split(/\s/);
    return buttons.map(parseButton);
};

export const counter = function (radix: number) {
    // Hard coded to 3 button presses, could be generalized if needed.
    // This doesn't handle shorter button sequences correctly,
    // but works when at least one button maps 0 -> 0.
    const counter = new Array(radix ** 3).keys();
    return counter.map((n) => n.toString(radix).padStart(3, "0"));
};

export const mapPressesToButtons = (presses: string, buttons: ((current: number) => number)[], radix: number) => {
    return presses.split("").map((press) => buttons[Number.parseInt(press, radix)]);
};

export const getUniqueValuesFromInitialValue = (
    initialValue: number,
    buttons: ((current: number) => number)[],
    maxLength = 4,
) => {
    const results = buttons.map((button) => button(initialValue));
    const limited = results.filter((value) => value.toString().length <= maxLength);
    return new Set(limited);
};

export const findUniqueValuesFromButtonPresses = (
    buttons: ((current: number) => number)[],
    buttonPresses: IteratorObject<string, undefined, unknown>,
    radix: number,
    initialValue = 0,
) => {
    const results = buttonPresses.map((press) => {
        const buttonMap = mapPressesToButtons(press, buttons, radix);

        let value = initialValue;
        for (const button of buttonMap) {
            value = button(value);
        }
        return value;
    });

    const uniqueResults = new Set(results);
    return uniqueResults;
};

export const findAllUniqueValues = (
    buttons: ((current: number) => number)[],
    initialValue = 0,
    maxDepth = Number.MAX_SAFE_INTEGER,
    maxLength = 4,
) => {
    let queue = new Set([initialValue]);
    const seen = new Set(queue);
    let depth = 0;

    while (depth++ < maxDepth && queue.size > 0) {
        const uniqueValuesForLayer = new Set(
            Iterator.from(queue).flatMap((current) => getUniqueValuesFromInitialValue(current, buttons, maxLength)),
        );
        queue = uniqueValuesForLayer.difference(seen);

        queue.forEach((value) => {
            seen.add(value);
        });
    }
    return seen;
};
