// Call with UI labels supplied by the caller. The bars are decorative and
// appear only if the request is still pending after the CSS delay.
export function loadingMarkup(label = '') {
  return '<div class="n5-native-frame">'+(label?'<p role="status">'+label+'</p>':'')+
    '<div class="n5-skeleton-lines" aria-hidden="true"><span></span><span></span><span></span></div></div>';
}
