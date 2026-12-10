'use strict';

const section = new URLSearchParams(location.search).get('section') || '';
const target = document.currentScript.dataset.target;
location.replace(`${target}#/${encodeURIComponent(section)}`);
