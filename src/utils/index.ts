


export function createPageUrl(pageName: string) {
    // Keep original casing to match Route paths
    return '/' + pageName.replace(/ /g, '-');
}
