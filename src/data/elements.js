const position = { x: 0, y: 0 };
const edgeType = 'smoothstep';

// Helper to create nodes
const createPerson = (id, label, gender, gen) => ({
  id,
  type: 'person', // Custom type
  data: { label, gender, generation: gen },
  position,
});

const createMarriage = (id) => ({
  id,
  type: 'marriage', // Small dot node
  data: {},
  position,
});

// Generation 1
const g1_1 = createPerson('1', 'Arthur P.', 'male', 1);
const g1_2 = createPerson('2', 'Elizabeth P.', 'female', 1);
const m1 = createMarriage('m1');

// Generation 2
const g2_1 = createPerson('3', 'Thomas P.', 'male', 2);
const g2_1_s = createPerson('4', 'Mary P.', 'female', 2); // Spouse of 3
const m2_1 = createMarriage('m2_1');

const g2_2 = createPerson('5', 'James P.', 'male', 2);
const g2_2_s = createPerson('6', 'Susan P.', 'female', 2); // Spouse
const m2_2 = createMarriage('m2_2');

const g2_3 = createPerson('7', 'Margaret H.', 'female', 2);
const g2_3_s = createPerson('8', 'Robert H.', 'male', 2); // Spouse
const m2_3 = createMarriage('m2_3');

// Generation 3 (Children of m2_1: Thomas & Mary)
const g3_1 = createPerson('9', 'Joseph P.', 'male', 3);
const g3_1_s = createPerson('10', 'Karen P.', 'female', 3);
const m3_1 = createMarriage('m3_1');

// (Child of m2_1)
const g3_2 = createPerson('11', 'Linda P.', 'female', 3);

// (Children of m2_2: James & Susan)
const g3_3 = createPerson('12', 'Michael P.', 'male', 3);
const g3_3_s = createPerson('13', 'Jessica P.', 'female', 3);
const m3_2 = createMarriage('m3_2');

// (Children of m2_3: Margaret & Robert)
const g3_4 = createPerson('14', 'William H.', 'male', 3);

// Generation 4 (Children of m3_1: Joseph & Karen)
const g4_1 = createPerson('15', 'Sarah P.', 'female', 4);
const g4_1_s = createPerson('16', 'David K.', 'male', 4);
const m4_1 = createMarriage('m4_1');

const g4_2 = createPerson('17', 'Emily P.', 'female', 4);

// (Child of m3_2: Michael & Jessica)
const g4_3 = createPerson('18', 'Daniel P.', 'male', 4);

// Generation 5 (Children of m4_1: Sarah & David)
const g5_1 = createPerson('19', 'Oliver K.', 'male', 5);
const g5_2 = createPerson('20', 'Sophie K.', 'female', 5);


export const initialNodes = [
  g1_1, g1_2, m1,
  g2_1, g2_1_s, m2_1, g2_2, g2_2_s, m2_2, g2_3, g2_3_s, m2_3,
  g3_1, g3_1_s, m3_1, g3_2, g3_3, g3_3_s, m3_2, g3_4,
  g4_1, g4_1_s, m4_1, g4_2, g4_3,
  g5_1, g5_2
];

export const initialEdges = [
  // Gen 1 Marriage
  { id: 'e1-m1', source: '1', target: 'm1', type: edgeType },
  { id: 'e2-m1', source: '2', target: 'm1', type: edgeType },
  
  // Gen 1 Children (Thomas, James, Margaret) form m1
  { id: 'm1-3', source: 'm1', target: '3', type: edgeType },
  { id: 'm1-5', source: 'm1', target: '5', type: edgeType },
  { id: 'm1-7', source: 'm1', target: '7', type: edgeType },

  // Gen 2 Marriages
  // Thomas (3) + Mary (4) -> m2_1
  { id: 'e3-m2_1', source: '3', target: 'm2_1', type: edgeType },
  { id: 'e4-m2_1', source: '4', target: 'm2_1', type: edgeType },

  // James (5) + Susan (6) -> m2_2
  { id: 'e5-m2_2', source: '5', target: 'm2_2', type: edgeType },
  { id: 'e6-m2_2', source: '6', target: 'm2_2', type: edgeType },

  // Margaret (7) + Robert (8) -> m2_3
  { id: 'e7-m2_3', source: '7', target: 'm2_3', type: edgeType },
  { id: 'e8-m2_3', source: '8', target: 'm2_3', type: edgeType },

  // Gen 3 Children
  // From Thomas (m2_1) -> Joseph (9), Linda (11)
  { id: 'm2_1-9', source: 'm2_1', target: '9', type: edgeType },
  { id: 'm2_1-11', source: 'm2_1', target: '11', type: edgeType },

  // From James (m2_2) -> Michael (12)
  { id: 'm2_2-12', source: 'm2_2', target: '12', type: edgeType },

  // From Margaret (m2_3) -> William (14)
  { id: 'm2_3-14', source: 'm2_3', target: '14', type: edgeType },

  // Gen 3 Marriages
  // Joseph (9) + Karen (10) -> m3_1
  { id: 'e9-m3_1', source: '9', target: 'm3_1', type: edgeType },
  { id: 'e10-m3_1', source: '10', target: 'm3_1', type: edgeType },

  // Michael (12) + Jessica (13) -> m3_2
  { id: 'e12-m3_2', source: '12', target: 'm3_2', type: edgeType },
  { id: 'e13-m3_2', source: '13', target: 'm3_2', type: edgeType },

  // Gen 4 Children
  // From Joseph (m3_1) -> Sarah (15), Emily (17)
  { id: 'm3_1-15', source: 'm3_1', target: '15', type: edgeType },
  { id: 'm3_1-17', source: 'm3_1', target: '17', type: edgeType },

  // From Michael (m3_2) -> Daniel (18)
  { id: 'm3_2-18', source: 'm3_2', target: '18', type: edgeType },

  // Gen 4 Marriages
  // Sarah (15) + David (16) -> m4_1
  { id: 'e15-m4_1', source: '15', target: 'm4_1', type: edgeType },
  { id: 'e16-m4_1', source: '16', target: 'm4_1', type: edgeType },

  // Gen 5 Children
  // From Sarah (m4_1) -> Oliver (19), Sophie (20)
  { id: 'm4_1-19', source: 'm4_1', target: '19', type: edgeType },
  { id: 'm4_1-20', source: 'm4_1', target: '20', type: edgeType },
];
