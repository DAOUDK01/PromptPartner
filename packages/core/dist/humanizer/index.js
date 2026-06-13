"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.humanizeText = humanizeText;
function humanizeText(text, mode = 'professional') {
    let humanized = text;
    switch (mode) {
        case 'academic':
            humanized = toAcademic(text);
            break;
        case 'student':
            humanized = toStudent(text);
            break;
        case 'professional':
            humanized = toProfessional(text);
            break;
        case 'research':
            humanized = toResearch(text);
            break;
        case 'business':
            humanized = toBusiness(text);
            break;
        case 'blog':
            humanized = toBlog(text);
            break;
    }
    return {
        original: text,
        humanized,
        mode
    };
}
function toAcademic(text) {
    let result = text;
    result = result.replace(/\bI think\b/gi, 'It is hypothesized that');
    result = result.replace(/\bI feel\b/gi, 'It is suggested that');
    result = result.replace(/\bbecause\b/gi, 'due to the fact that');
    result = result.replace(/\blike\b/gi, 'such as');
    result = result.replace(/\blots of\b/gi, 'a significant number of');
    return result;
}
function toStudent(text) {
    let result = text;
    result = result.replace(/\bIt is hypothesized that\b/gi, 'I think');
    result = result.replace(/\bdue to the fact that\b/gi, 'because');
    result = result.replace(/\bsuch as\b/gi, 'like');
    return result;
}
function toProfessional(text) {
    let result = text;
    result = result.replace(/\bI'm gonna\b/gi, 'I will');
    result = result.replace(/\bwanna\b/gi, 'want to');
    result = result.replace(/\bgonna\b/gi, 'going to');
    result = result.replace(/\bgotta\b/gi, 'have to');
    result = result.replace(/\byeah\b/gi, 'yes');
    result = result.replace(/\bnope\b/gi, 'no');
    return result;
}
function toResearch(text) {
    let result = text;
    result = result.replace(/\bwe found\b/gi, 'the results indicate');
    result = result.replace(/\bwe saw\b/gi, 'it was observed');
    result = result.replace(/\bshows\b/gi, 'demonstrates');
    return result;
}
function toBusiness(text) {
    let result = text;
    result = result.replace(/\bwe need to\b/gi, 'it is imperative that we');
    result = result.replace(/\bquickly\b/gi, 'in a timely manner');
    result = result.replace(/\bbetter\b/gi, 'enhanced');
    result = result.replace(/\buse\b/gi, 'utilize');
    return result;
}
function toBlog(text) {
    let result = text;
    result = result.replace(/\bIn conclusion\b/gi, 'Alright, let\'s wrap this up');
    result = result.replace(/\bHowever\b/gi, 'But here\'s the thing');
    return result;
}
