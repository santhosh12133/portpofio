/* Opening scene, shown while the page loads: a samurai waits in the wind as the sun comes up. When everything is ready he strikes,
   the picture falls open along his cut, and the portrait is standing where he stood.
   It starts by itself the moment this small file arrives; script.js only tells it how far the page has got, and when to end.
   The name is Santhosh in katakana, from outlines of the typeface Yuji Syuku (SIL Open Font License, see fonts/OFL.txt). */
(() => {
  const host = document.querySelector('.loader');
  if (!host || !window.Path2D || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const NAME = {"サ":"M914 434Q903 443 886 446Q868 450 848 450Q832 450 814 448Q796 447 779 446Q755 444 733 442Q711 441 695 443Q696 461 693 477Q690 493 687 507Q686 514 685 520Q684 526 683 531Q680 530 678 527Q676 525 675 524Q674 524 669 526Q672 530 670 532Q669 535 666 539Q662 542 660 544Q661 548 664 546Q668 545 668 545Q664 554 660 566Q655 579 653 587Q655 590 658 587Q660 584 660 584Q665 589 655 595Q651 597 648 600Q645 602 645 605Q652 601 652 604Q653 608 653 608Q647 612 646 625Q645 638 634 643Q637 652 636 656Q636 659 635 661Q634 663 633 666Q632 669 634 676Q630 680 625 684Q620 687 615 690Q615 693 620 694Q626 697 624 702Q616 700 610 708Q603 715 604 726Q594 722 589 729Q590 732 596 731Q602 730 604 732Q600 734 598 736Q597 738 596 740Q595 743 592 744Q590 746 583 746Q583 750 586 749Q590 749 592 752Q572 767 560 788Q548 808 527 826Q525 822 520 822Q515 822 513 820Q509 823 511 827Q513 831 513 831Q512 832 509 833Q503 835 498 838Q494 842 495 852Q488 852 482 853Q477 854 474 858Q471 857 472 852Q472 848 468 847Q464 857 456 860Q449 863 436 864L442 858Q438 858 436 860Q433 861 431 863Q429 865 426 866Q424 868 419 867Q436 857 446 842Q457 827 468 814Q478 800 492 793Q501 765 516 740Q532 714 545 688Q558 661 559 631Q569 631 570 622Q570 614 577 611Q575 601 577 590Q579 579 581 567Q584 556 586 544Q588 532 586 520Q591 524 594 522Q597 520 597 520Q589 510 590 498Q591 485 594 472Q595 465 596 458Q597 452 597 446Q547 444 494 452Q440 459 390 470Q389 476 389 481Q389 486 389 492Q389 498 388 504Q388 511 385 517Q391 518 390 524Q389 530 385 537L390 534Q387 543 387 557Q387 571 388 586Q389 606 388 626Q388 646 382 660Q377 664 372 663Q368 662 363 660Q360 659 356 658Q352 657 347 660Q323 637 319 611Q315 585 315 554Q315 536 314 516Q314 497 309 475Q278 475 250 486Q223 496 197 502Q181 487 160 472Q140 458 125 440Q110 421 108 396Q142 411 184 409Q226 407 264 402Q273 401 282 400Q292 399 300 398Q301 376 295 352Q289 329 282 306Q274 278 269 252Q264 227 271 209Q314 236 349 282Q384 328 385 391Q427 385 459 382Q491 379 524 377Q557 375 601 373Q605 347 604 308Q603 269 599 230Q595 192 589 168Q604 162 624 176Q643 190 662 212Q682 233 695 249Q698 252 700 255Q702 258 704 260Q704 269 704 280Q703 290 702 301Q701 318 700 336Q700 354 701 370Q706 376 724 376Q741 377 758 373Q774 369 776 364Q802 373 829 381Q856 389 878 400Q901 412 914 434ZM680 534Q684 538 682 552Q679 565 676 578Q672 590 672 590Q669 588 672 574Q674 559 677 546Q679 537 680 534ZM673 512Q673 514 672 518Q670 522 672 523Q673 521 676 517Q679 512 682 507Q685 502 682 496ZM572 758Q568 754 561 760Q558 763 557 764Q562 768 566 765Q571 762 572 758ZM533 791Q533 793 529 798Q526 801 524 804Q523 807 524 811Q524 811 531 802Q538 792 533 791Z","ン":"M877 367Q877 370 876 374Q875 377 873 380Q869 389 874 390Q874 407 854 424Q835 442 821 461Q820 462 821 467Q822 471 821 473Q819 476 814 478Q810 481 807 485Q797 500 781 522Q765 544 742 555Q729 583 704 601Q680 619 657 638Q607 679 547 722Q487 764 424 794Q396 808 370 818Q343 829 324 858Q302 849 276 821Q250 793 230 756Q210 720 207 687Q241 696 270 710Q298 724 327 738Q444 682 544 609Q645 536 734 453L742 455Q766 420 800 390Q834 359 860 320Q869 327 863 339Q857 351 850 362Q847 366 845 370Q843 373 842 376Q845 380 848 373Q850 369 852 366Q855 363 860 364Q859 373 864 372Q870 371 877 367ZM404 390Q403 406 393 410Q383 415 375 423Q335 412 308 386Q280 359 262 326Q243 292 228 261Q255 267 286 276Q316 284 342 298Q369 313 386 335Q403 357 404 390Z","ト":"M821 587Q817 596 808 600Q800 604 794 611Q761 620 730 606Q698 591 670 575Q664 572 658 568Q652 565 647 562Q617 546 588 532Q558 518 523 504Q517 516 517 536Q517 556 518 579Q519 592 520 604Q520 617 519 629Q519 630 516 634Q512 638 512 640Q512 643 517 648Q522 653 522 655Q524 667 524 688Q523 709 522 730Q521 741 520 751Q520 761 520 769Q520 807 520 842Q521 878 522 912Q512 920 493 918Q474 916 465 909Q461 891 450 878Q438 866 428 854Q419 842 418 825Q418 816 423 810Q428 805 430 797Q434 781 434 764Q433 746 431 726Q430 709 429 691Q428 673 430 654Q435 654 434 660Q433 667 433 667Q442 664 440 650Q438 635 430 636Q429 629 430 609Q430 589 429 575Q434 565 434 544Q433 522 430 500Q427 479 423 472Q424 471 426 470Q431 468 430 463Q425 435 426 407Q428 379 430 352Q433 321 434 292Q434 262 425 235Q422 226 413 216Q404 206 393 196Q380 183 368 170Q357 156 357 143Q376 144 404 148Q431 151 459 159Q487 167 508 180Q528 193 533 213Q536 224 534 238Q532 251 529 264Q528 270 526 276Q525 282 525 287Q521 327 522 359Q523 391 519 438Q552 451 591 458Q630 465 670 472Q709 478 741 492Q764 518 784 538Q805 557 821 587Z","シ":"M852 316Q845 326 844 338Q842 350 850 345Q853 349 852 352Q851 355 849 359Q846 363 844 368Q843 373 847 381Q836 388 832 402Q829 415 828 430Q826 445 820 457Q818 456 818 452Q817 448 817 448Q810 464 802 478Q794 493 785 507Q783 506 782 502Q782 499 782 499Q772 521 760 534Q749 546 738 572Q702 604 668 638Q635 673 597 704Q561 728 518 760Q475 792 429 813Q411 821 392 826Q372 831 361 851Q354 854 346 854Q339 855 332 851Q303 819 272 788Q242 757 224 713Q245 710 272 724Q298 737 319 750Q324 753 326 754Q410 727 476 680Q542 632 601 574Q660 516 720 460Q727 440 743 422Q759 404 774 388Q789 371 791 357Q798 353 804 346Q811 339 823 339Q822 336 822 332Q822 325 820 322Q842 311 852 293Q855 297 854 300Q854 303 853 306Q850 312 852 316ZM479 316Q456 329 421 330Q386 330 352 324Q318 318 297 313Q279 290 260 269Q240 248 235 213Q245 213 265 219Q285 225 308 232Q330 238 347 239Q353 239 359 239Q365 239 371 239Q383 239 394 239Q406 239 415 242Q430 247 445 259Q460 271 470 286Q480 301 479 316ZM485 492Q478 505 464 508Q449 510 433 510Q430 510 426 510Q423 510 420 510Q411 510 402 511Q392 512 383 513Q368 515 354 516Q339 517 326 516Q303 514 281 502Q259 489 244 470Q229 450 226 430Q233 428 242 430Q252 431 258 432Q263 433 264 433Q280 435 298 434Q316 433 334 432Q350 430 366 429Q381 428 394 430Q424 434 448 452Q472 471 485 492Z","ュ":"M842 811Q826 825 794 824Q763 822 727 817Q711 815 696 814Q680 812 665 811Q611 808 549 810Q487 811 426 816Q365 821 313 829Q299 831 280 839Q262 847 251 847Q233 847 224 831Q216 815 211 804Q203 796 193 789Q183 782 179 769Q183 768 187 768Q191 767 194 767Q199 768 204 767Q208 766 211 763Q256 769 304 766Q353 764 404 760Q441 757 479 754Q517 752 555 753Q564 697 576 634Q589 572 590 511Q560 515 524 518Q488 521 459 525Q449 526 438 526Q428 526 418 526Q402 525 388 526Q374 527 365 533Q354 531 344 530Q335 529 324 528Q311 505 296 484Q280 463 278 438Q282 439 286 442Q291 444 295 446Q306 452 317 456Q328 460 335 452Q340 453 341 458Q342 462 347 463Q408 465 468 461Q528 457 580 449Q582 446 582 440Q583 435 590 434Q628 438 664 456Q700 475 729 495Q731 507 722 510Q713 514 702 517Q693 518 684 520Q676 523 671 529Q665 535 664 546Q662 556 662 567Q662 573 662 578Q661 584 660 589Q658 601 654 612Q651 623 644 634Q644 638 645 642Q647 647 646 651Q641 652 641 662Q641 667 640 672Q638 676 630 676Q638 690 634 704Q630 719 624 732Q622 736 620 740Q618 745 617 749Q647 753 680 754Q713 756 738 743Q757 753 778 760Q800 767 818 778Q835 790 842 811Z"};
  const PAPER = '#f2efea', INK = '#0e0e0e', RED = '#a01010', TAU = Math.PI * 2;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, t) => a + (b - a) * t, step = (t, a, d) => clamp((t - a) / d);
  const out = (t, k = 3) => 1 - Math.pow(1 - t, k), inn = (t, k = 3) => t ** k, io = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const rnd = (s) => () => ((s = Math.imul(s ^ (s >>> 15), 1 | s), s ^= s + Math.imul(s ^ (s >>> 7), 61 | s), (s ^ (s >>> 14)) >>> 0) / 4294967296);
  /* Overlapping parts of a silhouette, each filled on its own so none cuts a hole in another */
  const parts = () => { const list = [], o = { list }; o.moveTo = (...a) => { list.push(new Path2D()); list[list.length - 1].moveTo(...a); }; ['lineTo', 'quadraticCurveTo', 'bezierCurveTo', 'closePath'].forEach((m) => { o[m] = (...a) => list[list.length - 1][m](...a); }); return o; };
  const glyph = {}; const letter = (c) => (glyph[c] ||= new Path2D(NAME[c]));
  /* A copy of the picture, its outermost pixels carried on past the screen, so no edge shows when it moves */
  const copy = (pic, W, H, e, d) => {
    const c = document.createElement('canvas'), x = c.getContext('2d'), w = pic.width, h = pic.height; c.width = Math.round((W + 2 * e) * d); c.height = Math.round((H + 2 * e) * d); x.setTransform(d, 0, 0, d, e * d, e * d);
    x.drawImage(pic, 0, 0, 2, h, -e, 0, e + 1, H); x.drawImage(pic, w - 2, 0, 2, h, W - 1, 0, e + 1, H); x.drawImage(pic, 0, 0, w, 2, -e, -e, W + 2 * e, e + 1); x.drawImage(pic, 0, h - 2, w, 2, -e, H - 1, W + 2 * e, e + 1); x.drawImage(pic, 0, 0, W, H); return c;
  };
  const flash = (x, cx, cy, ang, L, w, a, b, col) => { x.save(); x.translate(cx, cy); x.rotate(ang); x.fillStyle = col; const p = mix(-L, L, a), q = mix(-L, L, b); x.beginPath(); x.moveTo(p, 0); x.quadraticCurveTo((p + q) / 2, -w, q, 0); x.quadraticCurveTo((p + q) / 2, w, p, 0); x.fill(); x.restore(); };

  /* ---------- Canvas ---------- */
  const cv = document.createElement('canvas'), x = cv.getContext('2d'), s = { cv, x }; host.append(cv);
  const fit = () => { s.d = Math.min(devicePixelRatio || 1, 2); s.W = host.clientWidth; s.H = host.clientHeight; cv.width = Math.round(s.W * s.d); cv.height = Math.round(s.H * s.d); s.tall = s.H > s.W; s.base = () => x.setTransform(s.d, 0, 0, s.d, 0, 0); };
  fit();

  let blades, plumes, leaves, far, near, geo;
  const lay = () => {
    const { W, H, tall } = s, r = rnd(7), gy = H * (tall ? 0.735 : 0.80), fh = tall ? H * 0.235 : H * 0.36, R = tall ? W * 0.41 : H * 0.335;
    geo = { gy, fh, R, sx: W / 2, sy: gy - fh * 0.86, fx: W / 2, hill: (q) => gy + Math.pow((q - W / 2) / (W * 0.5 + 120), 2) * H * (tall ? 0.035 : 0.075) + Math.sin(q * 0.012 + 1) * 3 };
    const n = Math.round(clamp(W / 3.4, 150, 420)), k = tall ? 0.8 : 1;
    blades = Array.from({ length: n }, () => ({ x: mix(-30, W + 30, r()), h: mix(10, 44, r() ** 2) * k, w: mix(1.2, 3, r()), f: r() * 6, b: mix(-0.2, 0.5, r()) }));
    plumes = Array.from({ length: tall ? 11 : 20 }, () => { const side = r() < 0.5 ? -1 : 1, u = 0.5 + side * mix(tall ? 0.22 : 0.17, 0.53, r()); return { x: u * W, h: mix(70, 175, r()) * k * (H > 700 ? 1.12 : 0.9), f: r() * 6, w: mix(0.8, 1.25, r()) }; });
    leaves = Array.from({ length: tall ? 11 : 17 }, () => ({ u: r(), v: mix(0.08, 0.86, r()), z: mix(3.5, 8.5, r()), s: mix(0.12, 0.27, r()), f: r() * 6 }));
    const ridge = (seed, amp, step2) => { const q = rnd(seed), a = [q() * 6, q() * 6, q() * 6]; return Array.from({ length: Math.ceil(W / step2) + 3 }, (_, i) => { const u = (i * step2) / Math.max(W, 700); return amp * (0.5 + 0.5 * Math.sin(u * 5.2 + a[0])) * 0.7 + amp * 0.3 * Math.abs(Math.sin(u * 11 + a[1])) + amp * 0.08 * Math.sin(u * 37 + a[2]); }); };
    far = ridge(3, H * 0.17, 8); near = ridge(12, H * 0.10, 8);
  };
  lay();
  const range = (pts, base, dx, col, fade) => { const { H } = s; x.beginPath(); x.moveTo(-10, H); pts.forEach((h, i) => x.lineTo(i * 8 - 12 + dx, base - h)); x.lineTo(s.W + 20, H); x.closePath(); const g = x.createLinearGradient(0, base - H * 0.17, 0, base + H * 0.04); g.addColorStop(0, col); g.addColorStop(1, fade); x.fillStyle = g; x.fill(); };
  /* The figure, in units of a hundredth of its height, feet at 0,0, facing right; the wind comes from the right */
  const cloth = (t, a, n) => Math.sin(t * 0.0042 + a) * n + Math.sin(t * 0.0091 + a * 2.1) * n * 0.4;
  const body = (t, gust, reach) => {
    const c = (a, n) => cloth(t, a, n * (0.55 + gust * 0.75)), P = parts();
    // straw hat: a wide shallow cone, tipped down over the face
    P.moveTo(-21, 86.5); P.quadraticCurveTo(-8, 95, 3.5, 101.5); P.quadraticCurveTo(5, 102.2, 6.2, 101); P.quadraticCurveTo(14, 91.5, 25, 81); P.quadraticCurveTo(3, 79.2, -21, 86.5); P.closePath();
    // head and neck in its shadow
    P.moveTo(-6, 87); P.lineTo(-4.5, 74); P.lineTo(9, 73); P.lineTo(12, 86); P.closePath();
    // coat: shoulders, front edge, hem blown back
    P.moveTo(-3, 79); P.bezierCurveTo(-10, 77.5, -15, 75.5, -16.5, 71); P.bezierCurveTo(-19, 60, -18, 52, -20, 43);
    P.bezierCurveTo(-26, 34 + c(0, 1), -36, 28 + c(0.6, 2), -47 + c(1.2, 2.5), 25 + c(1.4, 4)); P.lineTo(-43 + c(1.3, 2.5), 20.5 + c(1.5, 4)); P.lineTo(-46 + c(1.5, 2.5), 15.5 + c(1.9, 4));
    P.bezierCurveTo(-33, 15 + c(1.2, 2), -23, 14, -14, 15); P.lineTo(12, 16); P.bezierCurveTo(14, 28, 14.5, 38, 14, 47); P.bezierCurveTo(14.6, 56, 16.5, 63, 15.5, 70); P.bezierCurveTo(14.5, 75.5, 11, 78, 7, 79); P.closePath();
    // wide trousers and sandals
    P.moveTo(-15, 24); P.bezierCurveTo(-17, 15, -20, 8, -21.5, 3.2); P.lineTo(-23, 0); P.lineTo(-9, 0); P.lineTo(-7.5, 3); P.lineTo(-3, 17); P.lineTo(1, 17); P.lineTo(5.5, 3); P.lineTo(6, 0); P.lineTo(20.5, 0); P.lineTo(19, 3); P.bezierCurveTo(17, 9, 14.5, 16, 12.5, 24); P.closePath();
    // far sleeve, and the near arm across to the hilt
    P.moveTo(8, 77); P.bezierCurveTo(17, 74, 20.5, 64, 23, 58, 24.5 + reach * 1.5, 51.5); P.lineTo(18.5, 48.5); P.bezierCurveTo(15, 47, 13, 45.5 + c(2, 0.8), 9, 42 + c(2.2, 1.4)); P.lineTo(4, 60); P.closePath();
    return P.list;
  };
  const figure = (px, py, h, t, gust, grip) => {
    const u = h / 102; x.save(); x.translate(px, py); x.scale(u, -u); x.fillStyle = INK; x.strokeStyle = INK; x.lineCap = 'round'; x.lineJoin = 'round';
    body(t, gust, grip).forEach((q) => x.fill(q));
    const c = (a, n) => cloth(t, a, n * (0.6 + gust)); // hat cord and sash, streaming
    x.lineWidth = 1.5; [[0, 0], [0.7, -3.4]].forEach(([a, d]) => { x.beginPath(); x.moveTo(-3, 80); x.bezierCurveTo(-14, 79 + c(a, 2) + d, -23, 75 + c(a + 1, 4) + d, -35 + c(a, 1.5), 76.5 + c(a + 2, 6) + d * 1.4); x.stroke(); });
    // two swords through the sash, edge up; the thumb eases the guard as he gets ready
    const saber = (ax, ay, bx, by, hx, hy, w) => { x.lineWidth = w; x.beginPath(); x.moveTo(ax, ay); x.quadraticCurveTo((ax + bx) / 2 - 1, (ay + by) / 2 + 3.4, bx, by); x.stroke(); x.lineWidth = w * 0.98; x.beginPath(); x.moveTo(ax + 1.6 + grip * 1.4, ay + 0.8 + grip * 0.5); x.quadraticCurveTo((ax + hx) / 2, (ay + hy) / 2 + 0.6, hx + grip * 1.5, hy + grip * 0.5); x.stroke(); };
    saber(17, 48, -44, 31.5, 36, 51, 2.9); saber(14, 43.5, -15, 34, 24, 46, 2.4);
    x.lineWidth = 1.5; x.beginPath(); x.moveTo(19.2 + grip * 1.4, 53.6 + grip); x.lineTo(21.2 + grip * 1.4, 44.6 + grip); x.stroke();
    if (grip > 0.3) { x.strokeStyle = '#fff'; x.lineWidth = 1.3; x.lineCap = 'butt'; x.beginPath(); x.moveTo(17.6, 48.6); x.lineTo(18.6 + (grip - 0.3) * 1.6, 48.9); x.stroke(); }
    x.restore();
  };
  /* After the stroke: low, front knee bent, blade held out level behind the cut */
  const finish = (px, py, h, t) => {
    const u = h / 102, c = (a, n) => cloth(t, a, n), P = parts(); x.save(); x.translate(px, py); x.scale(u, -u); x.fillStyle = INK; x.strokeStyle = INK; x.lineJoin = 'round';
    P.moveTo(3, 66); P.quadraticCurveTo(15, 74.5, 25.5, 80.2); P.quadraticCurveTo(27, 80.8, 28, 79.4); P.quadraticCurveTo(34, 69, 44.5, 57); P.quadraticCurveTo(24, 57, 3, 66); P.closePath();
    P.moveTo(12, 66); P.lineTo(9, 53); P.lineTo(29, 51); P.lineTo(32, 62); P.closePath();
    P.moveTo(14, 60); P.bezierCurveTo(4, 58, -4, 52, -9, 44); P.bezierCurveTo(-22, 39, -34, 38 + c(0, 1), -52, 41 + c(1, 2)); P.lineTo(-47, 35.5 + c(1.1, 2)); P.lineTo(-52, 30 + c(1.4, 2)); P.bezierCurveTo(-36, 25, -26, 23, -17, 23); P.lineTo(17, 21); P.bezierCurveTo(27, 28, 32, 38, 32, 47); P.bezierCurveTo(32, 55, 27, 59, 20, 60.5); P.closePath();
    P.moveTo(-14, 30); P.bezierCurveTo(-26, 22, -40, 11, -51, 4); P.lineTo(-56, 0); P.lineTo(-39, 0); P.lineTo(-37, 3); P.lineTo(-7, 17); P.lineTo(12, 20); P.lineTo(22, 4); P.lineTo(21, 0); P.lineTo(40, 0); P.lineTo(39, 3); P.bezierCurveTo(37, 14, 33, 26, 24, 33); P.closePath();
    P.moveTo(27, 56); P.bezierCurveTo(37, 53, 47, 50, 55, 49.5); P.lineTo(55, 45); P.bezierCurveTo(46, 42, 38, 38 + c(2, 1), 29, 37 + c(2, 1)); P.closePath(); P.list.forEach((q) => x.fill(q));
    x.lineCap = 'round'; x.lineWidth = 2.6; x.beginPath(); x.moveTo(51, 47); x.lineTo(68, 49.5); x.stroke(); x.lineWidth = 1.5; x.beginPath(); x.moveTo(68.5, 54); x.lineTo(70, 45); x.stroke();
    const B = new Path2D(); B.moveTo(70, 48.4); B.quadraticCurveTo(101, 52, 132, 61.5); B.quadraticCurveTo(103, 55, 69.6, 51); B.closePath(); x.fill(B); x.strokeStyle = PAPER; x.lineWidth = 0.35; x.stroke(B);
    x.strokeStyle = INK; x.lineWidth = 2.6; x.beginPath(); x.moveTo(8, 36); x.quadraticCurveTo(-18, 36, -43, 25); x.stroke(); x.restore();
  };
  const land = (p, t, gust, person) => {
    const { W, H } = s, { gy, R, sx, sy } = geo, e = out(p, 2); s.base();
    x.fillStyle = PAPER; x.fillRect(0, 0, W, H);
    const y = mix(gy + R * 0.75, sy, e); x.fillStyle = RED; x.beginPath(); x.arc(sx, y, R, 0, TAU); x.fill();
    // printed bands of mist across the sun, as in a woodblock
    x.fillStyle = PAPER; [[0.42, 0.030], [0.60, 0.018], [0.72, 0.010]].forEach(([k, w], i) => { const d = (1 - e) * 60 * (i % 2 ? -1 : 1) + Math.sin(t * 0.0004 + i) * 8, yy = sy + R * k; x.beginPath(); x.ellipse(sx + (i % 2 ? 1 : -1) * R * 0.34 + d, yy, R * mix(0.95, 0.6, i / 2), R * w * 1.5, 0, 0, TAU); x.fill(); });
    range(far, gy - H * 0.005, -p * 10, '#d3cbbf', PAPER); range(near, gy + H * 0.03, -p * 22, '#a79f94', '#d9d2c7');
    // name, brushed down the side
    const q = s.tall ? { h: H * 0.036, x: W - W * 0.055 - H * 0.036, y: H * 0.03 } : { h: H * 0.082, x: W * 0.93 - H * 0.082, y: H * 0.13 };
    [...'サントシュ'].forEach((c, i) => { const a = clamp((p * 1.35 - i * 0.2) * 5); if (!a) return; x.save(); x.globalAlpha = a; x.translate(q.x, q.y + i * q.h * 0.94 - (i === 4 ? q.h * 0.14 : 0)); x.scale(q.h / 1000, q.h / 1000); x.fillStyle = INK; x.fill(letter(c)); x.restore(); });
    person?.();
    // ground, then grass and pampas leaning in the wind
    x.fillStyle = INK; x.beginPath(); x.moveTo(-20, H + 20); for (let i = -20; i <= W + 20; i += 12) x.lineTo(i, geo.hill(i)); x.lineTo(W + 20, H + 20); x.closePath(); x.fill();
    x.beginPath(); blades.forEach((b) => { const y0 = geo.hill(b.x) + 3, sway = -(b.b + 0.35 + gust * 0.8 + Math.sin(t * 0.0034 + b.f + b.x * 0.011) * (0.18 + gust * 0.22)) * b.h; x.moveTo(b.x - b.w, y0); x.quadraticCurveTo(b.x + sway * 0.25, y0 - b.h * 0.7, b.x + sway, y0 - b.h * (1 - gust * 0.18)); x.quadraticCurveTo(b.x + sway * 0.3 + b.w, y0 - b.h * 0.6, b.x + b.w, y0); }); x.fill();
    x.strokeStyle = INK; x.lineCap = 'round'; plumes.forEach((b) => { const y0 = geo.hill(b.x) + 4, l = -(0.16 + gust * 0.42 + Math.sin(t * 0.0026 + b.f + b.x * 0.008) * (0.05 + gust * 0.07)) * b.h, tx = b.x + l, ty = y0 - b.h; x.lineWidth = 1.4 * b.w; x.beginPath(); x.moveTo(b.x, y0); x.quadraticCurveTo(b.x, y0 - b.h * 0.6, tx, ty); x.stroke();
      x.lineWidth = 1.5; x.beginPath(); for (let i = 0; i < 15; i++) { const k = i / 14, bx = mix(tx, b.x + l * 0.42, k * 0.62), by = mix(ty, y0 - b.h * 0.72, k), len = b.h * 0.17 * Math.sin((k * 0.82 + 0.16) * Math.PI) * (1 + 0.3 * Math.sin(i * 2.3 + b.f)); x.moveTo(bx, by); x.quadraticCurveTo(bx - len * 0.5, by - len * 0.34, bx - len * (0.75 + gust * 0.5), by + len * (0.22 - gust * 0.16)); } x.stroke(); });
    x.fillStyle = RED; leaves.forEach((l) => { const u = (((l.u - t * 0.001 * l.s * (0.35 + gust)) % 1.2) + 1.2) % 1.2 - 0.1, px = u * W, py = (l.v + Math.sin(t * 0.0016 + l.f) * 0.03) * H, on = Math.hypot(px - sx, py - y) < R; x.save(); x.translate(px, py); x.rotate(t * 0.0022 + l.f); x.scale(1, 0.35 + 0.6 * Math.abs(Math.sin(t * 0.003 + l.f))); x.fillStyle = on ? PAPER : RED; x.beginPath(); x.moveTo(-l.z, 0); x.quadraticCurveTo(0, -l.z * 0.75, l.z, 0); x.quadraticCurveTo(0, l.z * 0.75, -l.z, 0); x.fill(); x.restore(); });
  };

  /* ---------- Playing it ---------- */
  const t0 = performance.now(); let last = t0, gap = 0, p = 0, aim = 0, T = 0, ending = false, order = null;
  const stand = (t, g, k) => () => figure(geo.fx, geo.hill(geo.fx) + 2, geo.fh, t, g, k);
  const wait = (now) => { // sunrise: follows the real loading
    if (ending) return; const lag = Math.max(0, now - last), dt = Math.min(lag, Math.max(50, gap * 1.2)); gap = lag; last = now; T += dt; // when the phone is busy the scene pauses, it never jumps
    p += Math.min((Math.max(aim, Math.min(0.1, T / 9000)) - p) * 0.3, dt * 0.0026);
    const g = 0.25 + 0.75 * io(p); land(p, T, g, stand(T, g, io(step(p, 0.72, 0.28)))); order && p > 0.985 ? act(...order) : requestAnimationFrame(wait);
  };
  const refit = () => { if (ending || (host.clientWidth === s.W && host.clientHeight === s.H)) return; fit(); lay(); };
  addEventListener('resize', refit); wait(t0);
  const strike = (open, rate = 1) => { order = order || [open, rate]; setTimeout(() => act(open, rate), 900); }; // once the sun is up
  const act = (open, rate) => {
    if (ending) return; ending = true; removeEventListener('resize', refit);
    const { W, H } = s, ang = s.tall ? -0.62 : -0.30, cx = geo.sx, cy = geo.sy + geo.R * 0.02, dash = s.tall ? -W * 0.09 : W * 0.15; let t = 0, was = 0, gap = 0, opened = false, split = false;
    const show = () => { if (!opened) { opened = true; open(); } };
    /* The two halves are laid ready during the still moment; from there the graphics chip moves them on its own, however busy the page is */
    const fall = () => {
      if (split) return; split = true; const m = Math.min(W, H), e = Math.round(m * 0.2), dx = Math.cos(ang), dy = Math.sin(ang), F = 3 * (W + H), off = (Math.abs(W * dy) + Math.abs(H * dx)) * 0.65, X = cx + e, Y = cy + e, px = (a, b) => `${a.toFixed(1)}px, ${b.toFixed(1)}px`;
      const runs = [-1, 1].map((n) => {
        const c = copy(cv, W, H, e, s.d); c.style.cssText = `inset:auto;left:${-e}px;top:${-e}px;width:${W + 2 * e}px;height:${H + 2 * e}px;will-change:transform`;
        c.style.clipPath = `polygon(${[[-F, 0], [F, 0], [F, F], [-F, F]].map(([l, q]) => px(X + dx * l - n * dy * q, Y + dy * l + n * dx * q).replace(',', '')).join(',')})`; host.append(c);
        const go = (k, o) => `translate(${px(-n * dx * m * k - n * dy * off * o, -n * dy * m * k + n * dx * off * o)})`;
        return c.animate([{ transform: go(0, 0), easing: 'cubic-bezier(.2, .8, .3, 1)' }, { transform: go(0.03, 0), offset: 0.18, easing: 'cubic-bezier(.6, 0, .85, .45)' }, { transform: go(0.15, 1) }], { duration: 860 / rate, delay: 120 / rate, fill: 'both' });
      });
      requestAnimationFrame(() => { cv.remove(); host.style.background = 'none'; }); runs[1].finished.then(() => host.remove(), () => {});
    };
    const frame = (now) => {
      const dt = was ? now - was : 0; t += Math.min(dt, Math.max(50, gap * 1.2)) * rate; gap = dt; was = now;
      if (t < 430) {
        const still = T + Math.min(t, 110); // the wind drops the moment he moves
        const g = mix(1, 0.12, step(t, 90, 160));
        land(1, still + Math.max(0, t - 110) * 0.18, g, t < 90 ? stand(still, 1, 1) : t < 170 ? () => { const k = out(step(t, 90, 80)), h = geo.fh, y = geo.gy; x.fillStyle = INK; [[0.80, 0.9, 0.016], [0.66, 1.25, 0.03], [0.55, 1.5, 0.055], [0.44, 1.3, 0.035], [0.30, 1.05, 0.05], [0.17, 0.9, 0.022], [0.09, 0.75, 0.03]].forEach(([v, l, w], n) => flash(x, cx + (s.tall ? 0 : dash * k) - h * 0.12 * (n % 3), y - h * v, -0.03, h * l * 0.62, h * w * (1.1 - k * 0.5), 0, 1, INK)); } : () => finish(cx + dash, geo.hill(cx + dash) + 2, geo.fh, still));
        if (t > 110 && t < 400) { const a = out(step(t, 110, 90)), b = inn(step(t, 220, 170), 2); flash(x, cx, cy, ang, Math.hypot(W, H) * 0.62, Math.min(W, H) * 0.0085, b, a, '#fff'); x.globalAlpha = 0.9; flash(x, cx, cy + 1.5, ang, Math.hypot(W, H) * 0.62, 1.1, b, a, INK); x.globalAlpha = 1; }
        return requestAnimationFrame(frame);
      }
      land(1, T + 160, 0.12, () => finish(cx + dash, geo.hill(cx + dash) + 2, geo.fh, T + 110)); show(); fall(); // the page is measured now, while nothing on screen moves
    };
    requestAnimationFrame(frame); setTimeout(() => { show(); host.remove(); }, 1500 / rate + 3500); // never left standing in a sleeping tab
  };
  window.opening = { started: t0, reach: (v) => { aim = Math.max(aim, v); }, strike };
})();
