// Retrato a tinta: el sombrero tapa los ojos para que solo se vea la boca.
export const SKINS = [['Porcelana', '#f1ddd0', '#d9b3a3'], ['Arena', '#dcb08e', '#b98362'], ['Miel', '#b57d55', '#8d5838'], ['Caoba', '#7a4a33', '#56301f'], ['Ébano', '#4a2a20', '#2f1812']];
const LIPS = 'M350 578C384 556 418 540 434 546C444 551 452 551 462 546C478 540 512 556 546 578C522 624 488 644 448 644C408 644 374 624 350 578Z';
const FACE = 'M262 330C250 500 288 640 396 734C428 760 472 760 502 734C608 640 646 500 634 330Z';
export const portrait = () => `<svg viewBox="0 0 900 1000" preserveAspectRatio="xMidYMid slice" role="img" aria-label="Retrato de una mujer con sombrero negro y los labios del rojo elegido">
<defs><clipPath id="face"><path d="${FACE}"/></clipPath><clipPath id="lip"><path d="${LIPS}"/></clipPath>
<linearGradient id="gl"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".45" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="ag"><stop offset="0" stop-color="#8d8889"/><stop offset=".35" stop-color="#fff"/><stop offset=".6" stop-color="#9b9697"/><stop offset="1" stop-color="#e8e6e6"/></linearGradient></defs>
<path d="M270 300C196 420 190 600 262 720C300 700 316 660 310 600L590 600C588 670 606 704 650 722C716 600 706 420 628 300Z" fill="#150407"/>
<path d="M372 660V850C400 920 500 920 526 850V660Z" style="fill:var(--sk)"/><path d="M372 700C420 780 480 780 526 700V850C500 880 400 840 372 760Z" style="fill:var(--sh)"/>
<path d="M-20 1010C20 900 200 850 372 806C400 880 498 880 526 806C700 850 880 900 920 1010Z" fill="#150407"/>
<path d="M372 806C330 830 300 900 330 1010H400C380 930 400 880 420 862C396 850 380 830 372 806ZM526 806C568 830 600 900 566 1010H500C520 930 500 880 478 862C502 850 518 830 526 806Z" fill="#33101a"/>
<path d="${FACE}" style="fill:var(--sk)"/>
<g clip-path="url(#face)" style="fill:var(--sh)"><path d="M230 300H660V470C560 500 420 500 230 452Z"/><path d="M660 400C600 560 560 660 440 770H660Z" opacity=".75"/></g>
<path d="M452 470C456 492 462 506 474 512C480 522 468 530 456 528C450 534 440 534 434 528C424 530 416 524 420 514" fill="none" stroke="#150407" stroke-width="5" stroke-linecap="round"/>
<path d="${LIPS}" style="fill:var(--lip)"/>
<g clip-path="url(#lip)"><path d="M350 578C390 594 420 586 448 592C478 586 506 594 546 578V520H350Z" fill="#150407" opacity=".2"/><path d="M546 570C520 610 480 640 430 648H560Z" fill="#150407" opacity=".18"/>
<g class="gloss"><path d="M388 606C420 622 462 624 496 610C480 630 410 634 388 606Z" fill="url(#gl)"/><path d="M398 562L430 551L424 560Z" fill="#fff"/></g></g>
<path d="M340 572C370 594 410 586 430 588C440 589 444 594 448 594C452 594 456 589 466 588C486 586 526 594 556 572" fill="none" stroke="#150407" stroke-width="5" stroke-linecap="round"/>
<path d="M412 682C436 692 462 692 484 682" fill="none" stroke-width="6" stroke-linecap="round" style="stroke:var(--sh)"/>
<g fill="url(#ag)"><circle cx="268" cy="560" r="10"/><path d="M262 570H274L282 660C282 676 254 676 254 660Z"/><circle cx="632" cy="560" r="10"/><path d="M626 570H638L646 660C646 676 618 676 618 660Z"/></g>
<path d="M214 300C196 90 330 20 470 34C630 50 700 130 694 330L210 370Z" fill="#150407"/><path d="M207 268C340 312 560 300 693 226L696 292C560 356 330 366 207 340Z" fill="url(#ag)"/>
<path d="M30 430C40 300 330 330 480 300C640 268 850 170 880 280C908 390 700 474 500 488C300 502 20 540 30 430Z" fill="#150407"/><path d="M60 410C120 350 330 352 480 326C620 302 780 236 846 262" fill="none" stroke="#5b2a36" stroke-width="7" stroke-linecap="round"/>
</svg>`;
