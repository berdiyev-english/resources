export function cleanHtml(html){
 return html.replace(/<script\b(?=[^>]*\b(?:data-arena-[\w-]+|data-element-picker)\b)[^>]*>[\s\S]*?<\/script>\s*/gi,'');
}
