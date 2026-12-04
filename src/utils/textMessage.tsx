import React from "react";

export const formatMessage_firstSymbols = (messageText: string, messageLength = 50) => {
    if (messageText.length > messageLength) {
        return messageText.substring(0,messageLength)+'...';
    }
    return messageText;
}

export const camelCaseToSentence = (input: string) => {
    const result = input.replace(/([A-Z])/g, ' $1').trim();
    return result.charAt(0).toUpperCase() + result.slice(1).toLowerCase();
}

export const splitMessage = (text: string, breakSymbol='<br>') => {
    const textArr = text ? text.split(breakSymbol) : [''];

    return textArr.map((item, index) => <span key={`${item}_${index}`} className='new-line'>{item}</span>);
}

export const capitalizeFirstLetter = (str: string) => {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

const URL_SPLIT_REGEX = /(https?:\/\/[^\s;<>]+|www\.[^\s;<>]+)/gi;
const URL_START_REGEX = /^(https?:\/\/|www\.)/i;

const splitTrailingPunctuation = (rawUrl: string): { url: string; trailing: string } => {
    let url = rawUrl;
    let trailing = "";

    while (url.length > 0) {
        const lastChar = url[url.length - 1];
        if (lastChar === ")" && (url.match(/\(/g)?.length ?? 0) >= (url.match(/\)/g)?.length ?? 0)) {
            break;
        }
        if (/[.,;:!?)\]]/.test(lastChar)) {
            trailing = lastChar + trailing;
            url = url.slice(0, -1);
        } else {
            break;
        }
    }

    return { url, trailing };
};

export const renderTextWithLinks = (val?: string | null): React.ReactNode => {
    if (!val) return "";

    const parts = val.split(URL_SPLIT_REGEX);
    return parts.map((part, index) => {
        if (URL_START_REGEX.test(part)) {
            const { url, trailing } = splitTrailingPunctuation(part);
            if (!url) {
                return <React.Fragment key={index}>{part}</React.Fragment>;
            }
            const href = /^www\./i.test(url) ? `https://${url}` : url;
            return (
                <React.Fragment key={index}>
                    <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="is-link"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {url}
                    </a>
                    {trailing}
                </React.Fragment>
            );
        }
        return <React.Fragment key={index}>{part}</React.Fragment>;
    });
};