// Coordinates are in the original classification-body.png illustration, not screen pixels.
// Each callout pairs an anatomical key with its label height (% of the cropped view).
export const views = {
  overview: { size: 1840, width: 1520, top: -20,
    left: [['thyroid',14],['breast',27.5],['liver',36],['hip',52],['ankle',91]],
    right: [['brain',6],['lung',19.5],['heart',28],['kidney',42],['knee',70]] },
  head: { size: 510, top: -74,
    left: [['eye',36],['ear',56],['neck-nodes',77]],
    right: [['brain',24],['pituitary',48],['thyroid',72]] },
  chest: { size: 740, top: 62,
    left: [['airway',30],['lung',49],['breast',65]],
    right: [['thoracic-vessels',36],['mediastinum',52],['heart',69]] },
  abdomen: { size: 720, top: 325,
    left: [['liver',25],['gallbladder',40],['adrenal',54],['kidney',68],['bowel',83]],
    right: [['stomach',29],['spleen',44],['pancreas',59],['abdominal-vessels',75]] },
  pelvis: { size: 780, top: 495,
    left: [['gyn',40],['bladder',63]], right: [['rectum',48]] },
  skeleton: { size: 1820, top: -18,
    left: [['shoulder',20],['hip',50],['knee',70]],
    right: [['spine',30],['bones',59],['ankle',89]] },
}

// x, y, horizontal and vertical radii. Paired structures share a selection.
export const targets = {
  brain: [[443,103,54,30]], eye: [[409,156,22,14],[480,156,22,14]],
  pituitary: [[444,148,11,10]], ear: [[373,171,17,18],[514,171,17,18]],
  thyroid: [[444,300,32,25]], 'neck-nodes': [[398,282,10,27],[488,282,10,27]],
  lung: [[365,440,59,91],[539,427,43,78]],
  airway: [[444,350,12,23]], heart: [[456,484,56,48]],
  breast: [[344,497,49,49],[545,497,49,49]],
  'thoracic-vessels': [[445,398,28,21]], mediastinum: [[484,432,13,9]],
  liver: [[370,581,56,34]], spleen: [[549,604,18,40]],
  gallbladder: [[368,624,16,11]], stomach: [[489,603,37,35]],
  pancreas: [[453,655,44,13]], bowel: [[439,793,128,62]],
  kidney: [[354,691,24,36],[532,691,24,36]],
  adrenal: [[371,650,15,10],[514,650,15,10]],
  'abdominal-vessels': [[446,707,19,33]],
  gyn: [[443,886,36,29],[382,896,22,15],[504,896,22,15]],
  bladder: [[443,949,33,20]], rectum: [[450,838,18,22]],
  spine: [[443,540,24,103]], shoulder: [[274,379,37,37],[611,379,37,37]],
  hip: [[316,931,45,46],[570,931,45,46]],
  bones: [[544,1081,32,110],[343,1081,32,110]],
  knee: [[343,1245,49,49],[540,1245,49,49]],
  ankle: [[330,1667,54,85],[547,1667,54,85]],
}

export function viewFor(id) {
  if (id === 'prostate') return 'pelvis'
  return Object.keys(views).find(key => [...views[key].left, ...views[key].right].some(([name]) => name === id)) || 'overview'
}

// Follow the visible contours where adjacent organs would share an elliptical hit area.
export const contours = {
  lung: 'M419 390 Q418 339 378 354 C324 378 286 485 312 529 Q332 556 397 526 Q415 510 405 492 Q382 466 407 431 Z M478 409 Q461 359 501 350 C545 347 599 473 576 525 Q561 552 508 537 Q529 496 501 456 L500 428 Z',
  heart: 'M430 443 Q446 432 466 442 Q494 450 503 472 C518 504 515 543 494 534 Q437 522 411 492 Q394 476 401 455 Q411 428 430 443 Z',
  liver: 'M321 665 Q294 533 388 541 Q449 547 477 560 Q457 601 407 607 L361 615 Z',
  stomach: 'M461 548 Q492 578 462 602 Q448 612 422 609 L424 635 Q495 658 530 610 Q540 562 485 553 Z',
  pancreas: 'M409 674 Q401 645 440 645 Q505 645 534 616 Q502 662 455 665 Q424 683 409 674 Z',
  bowel: 'M312 735 Q326 714 371 731 Q445 762 522 724 Q584 700 576 789 Q578 848 542 860 L351 860 Q299 851 312 735 Z',
}
