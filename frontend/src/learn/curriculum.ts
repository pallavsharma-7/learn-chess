import type { Lesson, LessonCategoryMeta } from './types.ts';

export const LESSON_CATEGORIES: readonly LessonCategoryMeta[] = [
  {
    id: 'fundamentals',
    code: 'A',
    title: 'Chess Fundamentals',
    description: 'Board layout, coordinates, piece movement, and capturing safely.',
  },
  {
    id: 'special-rules',
    code: 'B',
    title: 'Special Rules',
    description: 'Castling, en passant, pawn promotion, checkmate, and draws.',
  },
  {
    id: 'openings',
    code: 'C',
    title: 'Opening Principles',
    description: 'Center control, piece development, king safety, and common mistakes.',
  },
  {
    id: 'tactics',
    code: 'D',
    title: 'Chess Tactics',
    description: 'Forks, pins, skewers, and discovered attacks.',
  },
  {
    id: 'checkmates',
    code: 'E',
    title: 'Checkmate Patterns',
    description: 'Back-rank, ladder, and classic mating patterns.',
  },
  {
    id: 'endgames',
    code: 'F',
    title: 'Basic Endgames',
    description: 'King opposition, pawn promotion, and king-and-rook mate.',
  },
] as const;

export const LESSONS: readonly Lesson[] = [
  // A. Chess Fundamentals
  {
    id: 'fund-chessboard-intro',
    categoryId: 'fundamentals',
    title: 'Introduction to the Chessboard',
    description: 'Understand the 8×8 grid, ranks, files, and starting setup.',
    difficulty: 'beginner',
    estimatedMinutes: 2,
    completionType: 'concept',
    explanation:
      'A chessboard is an 8×8 grid of 64 alternating light and dark squares. Vertical columns are called files (a–h) and horizontal rows are called ranks (1–8).',
    objectives: [
      'Identify ranks (1–8) and files (a–h) on the board.',
      'Confirm the starting placement of all 32 pieces.',
    ],
    teachingSteps: [
      {
        id: 'fund-intro-grid',
        stage: 'learn',
        title: 'Ranks, Files & Starting Setup',
        fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        playerColor: 'w',
        explanation:
          'White pieces start on ranks 1 and 2; Black pieces start on ranks 7 and 8. Notice that each queen begins on a square matching her own color (d1 for White, d8 for Black).',
        annotations: {
          arrows: [],
          highlights: [
            { square: 'd1', color: 'green' },
            { square: 'd8', color: 'amber' },
          ],
        },
      },
    ],
    diagramFen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
    reviewSummary:
      'You now know how the 8×8 board is organized into files (a–h), ranks (1–8), and starting piece positions.',
  },
  {
    id: 'fund-coordinates-notation',
    categoryId: 'fundamentals',
    title: 'Board Coordinates & Notation',
    description: 'Read square coordinates and play central pawn moves in notation.',
    difficulty: 'beginner',
    estimatedMinutes: 3,
    completionType: 'exercise',
    explanation:
      'Every square has a unique coordinate combining its file letter and rank number, such as e4 or d5. In standard algebraic notation, pawn moves simply name the destination square (e4), while piece moves use a capital letter (N for Knight, B for Bishop, R for Rook, Q for Queen, K for King).',
    objectives: [
      'Read file letters (a–h) and rank numbers (1–8).',
      'Move a pawn to a central square using algebraic notation.',
    ],
    exercise: {
      fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
      playerColor: 'w',
      objective: 'Play e4 or d4 to place a pawn on a central square.',
      steps: [
        {
          acceptedUci: ['e2e4', 'd2d4'],
          hint: 'Move the e2 pawn to e4 or the d2 pawn to d4.',
        },
      ],
      successFeedback:
        'Well done. You played a central pawn advance (e4 or d4), claiming space in the center of the board.',
    },
  },
  {
    id: 'fund-pieces-captures',
    categoryId: 'fundamentals',
    title: 'Piece Movement & Captures',
    description: 'Practice how knights jump in an L-shape and capture enemy pieces.',
    difficulty: 'beginner',
    estimatedMinutes: 4,
    completionType: 'exercise',
    explanation:
      'Each of the six chess pieces moves in its own pattern: rooks along ranks and files, bishops diagonally, queens in any straight line, kings one square in any direction, pawns forward one square (capturing diagonally), and knights in an L-shape—the only piece that can jump over others.',
    objectives: [
      'Recognize how a knight jumps in an L-shape.',
      'Capture an undefended enemy piece safely.',
    ],
    exercise: {
      fen: '4k3/8/8/3p4/8/4N3/8/4K3 w - - 0 1',
      playerColor: 'w',
      objective: 'Use the White knight on e3 to capture the undefended Black pawn on d5.',
      steps: [
        {
          acceptedUci: ['e3d5'],
          hint: 'Knights move two squares in one direction and one square perpendicular. Jump from e3 to d5.',
        },
      ],
      successFeedback:
        'Correct. The knight jumped in an L-shape from e3 to capture the pawn on d5 (Nxd5).',
    },
  },

  // B. Special Rules
  {
    id: 'spec-castling',
    categoryId: 'special-rules',
    title: 'Castling for King Safety',
    description: 'Learn when castling is legal and execute kingside castling.',
    difficulty: 'beginner',
    estimatedMinutes: 4,
    completionType: 'exercise',
    explanation:
      'Castling moves the king two squares toward a rook and places the rook on the square the king crossed. Neither piece may have moved earlier, the squares between them must be empty, and the king cannot castle out of, through, or into check.',
    objectives: [
      'Understand the conditions required to castle.',
      'Execute kingside castling (O-O).',
    ],
    exercise: {
      fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
      playerColor: 'w',
      objective: 'Castle kingside (O-O) by moving the White king from e1 to g1.',
      steps: [
        {
          acceptedUci: ['e1g1'],
          hint: 'Select the king on e1 and click g1 to castle kingside.',
        },
      ],
      successFeedback:
        'Great. Kingside castling (O-O) tucks the king behind the f2–h2 pawns and brings the h1 rook toward the center.',
    },
  },
  {
    id: 'spec-en-passant',
    categoryId: 'special-rules',
    title: 'En Passant Capture',
    description: 'Spot and execute the special pawn capture in passing.',
    difficulty: 'intermediate',
    estimatedMinutes: 4,
    completionType: 'exercise',
    explanation:
      'When a pawn advances two squares from its starting rank and lands directly beside an enemy pawn, the enemy pawn may capture it "in passing" (en passant) as if it had moved only one square. This capture is only legal on the immediate next turn.',
    objectives: [
      'Spot when an opponent pawn has just advanced two squares.',
      'Capture en passant on the immediate next move.',
    ],
    exercise: {
      fen: '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1',
      playerColor: 'w',
      objective: 'Black just played d7–d5. Capture the d5 pawn en passant with your e5 pawn.',
      steps: [
        {
          acceptedUci: ['e5d6'],
          hint: 'Move your e5 pawn diagonally to d6 to capture the d5 pawn en passant.',
        },
      ],
      successFeedback:
        'Correct. En passant (exd6) removes the Black pawn on d5 and places your pawn on d6.',
    },
  },
  {
    id: 'spec-promotion',
    categoryId: 'special-rules',
    title: 'Pawn Promotion',
    description: 'Advance a pawn to the 8th rank and promote it to a Queen.',
    difficulty: 'beginner',
    estimatedMinutes: 3,
    completionType: 'exercise',
    explanation:
      'When a pawn reaches the farthest rank (8th rank for White, 1st rank for Black), it immediately transforms into a queen, rook, bishop, or knight of the same color. Most promotions choose a queen because it is the most powerful piece.',
    objectives: [
      'Advance a pawn to the 8th rank.',
      'Promote the pawn to a queen to win decisively.',
    ],
    exercise: {
      fen: '2k5/P7/8/8/8/8/8/4K3 w - - 0 1',
      playerColor: 'w',
      objective: 'Advance the a7 pawn to a8 and promote it to a Queen.',
      steps: [
        {
          acceptedUci: ['a7a8q'],
          hint: 'Move the pawn from a7 to a8 and select the Queen in the promotion dialog.',
        },
      ],
      successFeedback:
        'Promoted to Queen (a8=Q). With a queen and king against a lone king, White has a decisive advantage.',
    },
  },
  {
    id: 'spec-stalemate-draws',
    categoryId: 'special-rules',
    title: 'Checkmate vs Stalemate',
    description: 'Deliver checkmate without accidentally trapping the king in stalemate.',
    difficulty: 'beginner',
    estimatedMinutes: 4,
    completionType: 'exercise',
    explanation:
      'Checkmate occurs when a king is in check and has no legal way to escape. Stalemate occurs when the side to move is NOT in check but has no legal moves—resulting in an immediate draw. Always leave your opponent a legal move unless you are delivering check.',
    objectives: [
      'Distinguish checkmate from stalemate.',
      'Deliver checkmate instead of accidentally stalemating.',
    ],
    exercise: {
      fen: '7k/5Q2/6K1/8/8/8/8/8 w - - 0 1',
      playerColor: 'w',
      objective: 'Deliver checkmate in one move without stalemating Black.',
      steps: [
        {
          acceptedUci: ['f7g7', 'f7f8', 'f7h7'],
          hint: 'Deliver check directly with the queen on g7, f8, or h7 while keeping the king on g6 supporting.',
        },
      ],
      successFeedback:
        'Checkmate. The Black king is in check and has no legal escape squares.',
    },
  },

  // C. Opening Principles
  {
    id: 'open-principles-overview',
    categoryId: 'openings',
    title: 'Understanding Opening Principles',
    description: 'Master center control, piece development, and king safety through guided demonstrations.',
    difficulty: 'beginner',
    estimatedMinutes: 6,
    completionType: 'exercise',
    explanation:
      'Strong openings rely on three connected principles: controlling the center, developing minor pieces toward active squares, and castling early for king safety.',
    objectives: [
      'Identify and contest the four central squares (e4, d4, e5, d5).',
      'Develop knights and bishops before launching premature queen attacks.',
      'Castle promptly once the kingside pieces are developed.',
    ],
    teachingSteps: [
      {
        id: 'open-learn-center',
        stage: 'learn',
        title: 'A. Controlling the Centre',
        fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        playerColor: 'w',
        explanation:
          'The four central squares—e4, d4, e5, and d5—are the most important territory on the board. Pieces placed in or aiming at the center control more squares and can switch quickly to either flank.',
        annotations: {
          arrows: [],
          highlights: [
            { square: 'e4', color: 'green' },
            { square: 'd4', color: 'green' },
            { square: 'e5', color: 'amber' },
            { square: 'd5', color: 'amber' },
          ],
        },
      },
      {
        id: 'open-demo-e4',
        stage: 'demonstrate',
        title: 'A. Claiming the Center with a Pawn',
        fen: 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
        playerColor: 'w',
        explanation:
          'Advancing a central pawn immediately stakes a claim in the center and opens diagonals for your bishop and queen.',
        suggestedMove: {
          uci: 'e2e4',
          san: '1. e4',
          explanation:
            '1. e4 places a pawn on a central square and attacks d5 and f5 while opening lines for the f1 bishop and d1 queen.',
          accomplishes: 'Occupies e4, controls d5/f5, and frees two pieces.',
          opponentResponse: 'Black typically answers 1...e5 or 1...c5 to contest the center.',
        },
        annotations: {
          arrows: [
            { from: 'e2', to: 'e4', color: 'green' },
            { from: 'e4', to: 'd5', color: 'blue' },
            { from: 'e4', to: 'f5', color: 'blue' },
          ],
          highlights: [
            { square: 'd5', color: 'blue' },
            { square: 'f5', color: 'blue' },
          ],
        },
      },
      {
        id: 'open-demo-develop',
        stage: 'demonstrate',
        title: 'B. Developing Knights and Bishops',
        fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
        playerColor: 'w',
        explanation:
          'After 1. e4 e5, bring your knights and bishops toward the center. Developing a new piece each turn is far stronger than moving the same piece repeatedly.',
        suggestedMove: {
          uci: 'g1f3',
          san: '2. Nf3',
          explanation:
            '2. Nf3 develops the kingside knight to its most natural square, attacking Black’s e5 pawn and clearing g1–f1 for castling.',
          accomplishes: 'Develops a minor piece, pressures e5, and prepares O-O.',
          opponentResponse: 'Black usually defends e5 with 2...Nc6.',
        },
        annotations: {
          arrows: [
            { from: 'g1', to: 'f3', color: 'green' },
            { from: 'f3', to: 'e5', color: 'amber' },
            { from: 'f1', to: 'c4', color: 'blue' },
          ],
          highlights: [
            { square: 'f3', color: 'green' },
            { square: 'c4', color: 'blue' },
          ],
        },
      },
      {
        id: 'open-understand-queen',
        stage: 'understand',
        title: 'B. Good Development vs Premature Queen Attack',
        fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
        playerColor: 'w',
        explanation:
          'Compare a principled knight development (2. Nf3) against an early queen sortie (2. Qh5). Bringing the queen out too soon lets your opponent develop pieces while attacking it.',
        comparisons: [
          {
            id: 'comp-nf3',
            uci: 'g1f3',
            san: '2. Nf3',
            label: 'Good: Develop Knight',
            quality: 'good',
            explanation:
              'Develops a minor piece toward the center, attacks e5, and cannot be easily chased away.',
            opponentReplyUci: 'b8c6',
            opponentReplySan: '2...Nc6',
            opponentReplyExplanation:
              'Black defends e5 naturally; White continues smoothly with Bc4 or Bb5.',
            annotations: {
              arrows: [{ from: 'g1', to: 'f3', color: 'green' }],
              highlights: [{ square: 'f3', color: 'green' }],
            },
          },
          {
            id: 'comp-qh5',
            uci: 'd1h5',
            san: '2. Qh5',
            label: 'Mistake: Early Queen',
            quality: 'mistake',
            explanation:
              'Hopes for a cheap attack on e5 and f7, but exposes the queen to attack.',
            opponentReplyUci: 'b8c6',
            opponentReplySan: '2...Nc6',
            opponentReplyExplanation:
              'Black defends e5 while developing a knight, and next plans ...g6 or ...Nf6 to chase the queen with free tempo.',
            annotations: {
              arrows: [{ from: 'd1', to: 'h5', color: 'red' }],
              highlights: [{ square: 'h5', color: 'red' }],
            },
          },
        ],
        annotations: {
          arrows: [
            { from: 'g1', to: 'f3', color: 'green' },
            { from: 'd1', to: 'h5', color: 'red' },
          ],
          highlights: [],
        },
      },
      {
        id: 'open-demo-castle',
        stage: 'demonstrate',
        title: 'C. King Safety Through Castling',
        fen: 'r1bqk1nr/pppp1ppp/2n5/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4',
        playerColor: 'w',
        explanation:
          'Because White developed both the f3 knight and c4 bishop, the squares between the king and h1 rook are clear. Development directly unlocks castling.',
        suggestedMove: {
          uci: 'e1g1',
          san: '4. O-O',
          explanation:
            'Castling moves the king to g1 behind three unmoved pawns and activates the rook toward the center on f1.',
          accomplishes: 'Protects the king and connects the back-rank pieces.',
          opponentResponse: 'White is now ready to contest the center with c3 and d4.',
        },
        annotations: {
          arrows: [{ from: 'e1', to: 'g1', color: 'green' }],
          highlights: [
            { square: 'g1', color: 'green' },
            { square: 'f1', color: 'blue' },
          ],
        },
      },
    ],
    exercise: {
      fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
      playerColor: 'w',
      objective:
        'D. Practise: After 1. e4 e5 2. Nf3 Nc6, develop your kingside bishop to an active square that prepares castling.',
      steps: [
        {
          acceptedUci: ['f1c4', 'f1b5'],
          hint: 'Develop the f1 bishop to c4 (targeting f7) or b5 (pinning the c6 knight) so you can castle next.',
          hintAnnotations: {
            arrows: [
              { from: 'f1', to: 'c4', color: 'green' },
              { from: 'f1', to: 'b5', color: 'blue' },
            ],
            highlights: [
              { square: 'c4', color: 'green' },
              { square: 'b5', color: 'blue' },
            ],
          },
          alternativesNote:
            'Moves like 3. Nxe5 lose time after 3...Nxe5, and slow pawn pushes like 3. a3 or 3. h3 delay development and castling.',
        },
      ],
      successFeedback:
        'Excellent! Developing the f1 bishop to c4 or b5 puts pressure on Black, develops a new piece, and clears the back rank so White can castle.',
    },
    reviewSummary:
      'You have completed the three pillars of opening play: (1) contest the center with pawns and pieces, (2) develop knights and bishops before the queen, and (3) castle early to shelter your king.',
  },
  {
    id: 'open-center-development',
    categoryId: 'openings',
    title: 'Control the Center & Develop',
    description: 'Develop a knight toward the center while pressuring Black’s e5 pawn.',
    difficulty: 'beginner',
    estimatedMinutes: 3,
    completionType: 'exercise',
    explanation:
      'Knights belong near the center where they control up to eight squares instead of two on the rim. Developing your kingside knight to f3 attacks Black’s central pawn and clears the path for kingside castling.',
    objectives: [
      'Develop a minor piece toward the center.',
      'Attack central squares while preparing to castle.',
    ],
    exercise: {
      fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
      playerColor: 'w',
      objective: 'Develop your kingside knight toward the center and attack e5.',
      steps: [
        {
          acceptedUci: ['g1f3'],
          hint: 'Develop the g1 knight to f3, attacking the e5 pawn and clearing the way for castling.',
        },
      ],
      successFeedback:
        'Strong developing move (Nf3). It develops a piece, pressures e5, and prepares kingside castling.',
    },
  },
  {
    id: 'open-king-safety',
    categoryId: 'openings',
    title: 'King Safety in the Opening',
    description: 'Secure your king early before opening lines in the center.',
    difficulty: 'beginner',
    estimatedMinutes: 3,
    completionType: 'exercise',
    explanation:
      'Leaving your king in the center while files open up invites tactical attacks. Once your kingside knight and bishop are developed, castling early connects your rooks and shelters the king.',
    objectives: [
      'Recognize when development allows safe castling.',
      'Castle to secure the king before launching an attack.',
    ],
    exercise: {
      fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 0 5',
      playerColor: 'w',
      objective: 'Secure your king by castling kingside.',
      steps: [
        {
          acceptedUci: ['e1g1'],
          hint: 'Move your king from e1 to g1 to complete kingside castling.',
        },
      ],
      successFeedback:
        'Good discipline. Castling early keeps your king safe while your pieces prepare to contest the center.',
    },
  },

  // D. Chess Tactics
  {
    id: 'tac-knight-fork',
    categoryId: 'tactics',
    title: 'The Knight Fork',
    description: 'Attack the Black king and rook simultaneously with one knight jump.',
    difficulty: 'intermediate',
    estimatedMinutes: 4,
    completionType: 'exercise',
    explanation:
      'A fork is a single move that attacks two or more enemy pieces at once. Knights are especially dangerous forking pieces because their L-shaped jump cannot be blocked, and they can attack rooks and queens without being attacked back.',
    objectives: [
      'Spot two high-value targets on knight-jump squares.',
      'Fork the Black king and rook simultaneously.',
    ],
    exercise: {
      fen: 'r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1',
      playerColor: 'w',
      objective: 'Play a knight move that checks the Black king and attacks the a8 rook at the same time.',
      steps: [
        {
          acceptedUci: ['d5c7'],
          hint: 'Look for a square where the knight attacks both e8 and a8: c7.',
        },
      ],
      successFeedback:
        'Royal fork (Nc7+). The king must move out of check, allowing White to capture the rook on a8.',
    },
  },
  {
    id: 'tac-pin',
    categoryId: 'tactics',
    title: 'The Absolute Pin',
    description: 'Pin an enemy knight to the king along an open diagonal.',
    difficulty: 'intermediate',
    estimatedMinutes: 4,
    completionType: 'exercise',
    explanation:
      'A pin occurs when a bishop, rook, or queen attacks an enemy piece that cannot move without exposing a more valuable piece behind it. When the piece behind is the king, it is an absolute pin—the pinned piece is legally unable to move.',
    objectives: [
      'Align a long-range piece against an enemy piece and king on the same line.',
      'Create an absolute pin against the Black knight.',
    ],
    exercise: {
      fen: '4k3/8/2n5/8/B7/8/8/4K3 w - - 0 1',
      playerColor: 'w',
      objective: 'Pin the Black knight on c6 to the Black king on e8 along the a4–e8 diagonal.',
      steps: [
        {
          acceptedUci: ['a4b5'],
          hint: 'Move your bishop from a4 to b5 to pin the c6 knight against the e8 king.',
        },
      ],
      successFeedback:
        'Absolute pin (Bb5). The c6 knight cannot move without exposing the Black king on e8.',
    },
  },
  {
    id: 'tac-skewer',
    categoryId: 'tactics',
    title: 'The Skewer',
    description: 'Force the enemy king to step aside and win the queen behind it.',
    difficulty: 'intermediate',
    estimatedMinutes: 4,
    completionType: 'exercise',
    explanation:
      'A skewer is the reverse of a pin: a high-value piece (like the king or queen) is attacked first and forced to move out of the way, exposing a valuable piece behind it along the same rank, file, or diagonal.',
    objectives: [
      'Attack the enemy king along an open line with a valuable piece behind it.',
      'Force the king to move and win the piece behind it.',
    ],
    exercise: {
      fen: '4k2q/8/8/8/8/8/R7/4K3 w - - 0 1',
      playerColor: 'w',
      objective: 'Skewer the Black king on e8 and the queen on h8 along the 8th rank.',
      steps: [
        {
          acceptedUci: ['a2a8'],
          hint: 'Move your rook from a2 to a8 to check the king along the 8th rank.',
        },
      ],
      successFeedback:
        'Skewer (Ra8+). Once the Black king steps off the 8th rank, the queen on h8 falls.',
    },
  },

  // E. Checkmate Patterns
  {
    id: 'mate-back-rank',
    categoryId: 'checkmates',
    title: 'Back-Rank Mate',
    description: 'Exploit a king trapped behind its own unmoved pawns.',
    difficulty: 'beginner',
    estimatedMinutes: 3,
    completionType: 'exercise',
    explanation:
      'When a castled king is trapped behind its own unmoved pawns on the back rank, a rook or queen reaching that rank can deliver an immediate checkmate because the pawns block the king from escaping forward.',
    objectives: [
      'Recognize when a king has no escape squares ("luft") off the back rank.',
      'Deliver back-rank checkmate with a rook.',
    ],
    exercise: {
      fen: '6k1/5ppp/8/8/8/8/8/3R2K1 w - - 0 1',
      playerColor: 'w',
      objective: 'Deliver back-rank checkmate in one move.',
      steps: [
        {
          acceptedUci: ['d1d8'],
          hint: 'Send the rook from d1 to the 8th rank (d8).',
        },
      ],
      successFeedback:
        'Checkmate (Rd8#). Black’s own f7, g7, and h7 pawns block the king’s escape.',
    },
  },
  {
    id: 'mate-ladder',
    categoryId: 'checkmates',
    title: 'Ladder Mate',
    description: 'Use two rooks together to seal the 7th rank and mate on the 8th.',
    difficulty: 'beginner',
    estimatedMinutes: 3,
    completionType: 'exercise',
    explanation:
      'With two rooks (or a rook and queen), you can push the enemy king step by step to the edge of the board by alternating checks on adjacent ranks or files. One rook cuts off the king’s retreat while the other delivers checkmate.',
    objectives: [
      'Use one rook to cut off the 7th rank.',
      'Use the second rook to deliver checkmate on the 8th rank.',
    ],
    exercise: {
      fen: '4k3/1R6/8/8/8/8/R7/4K3 w - - 0 1',
      playerColor: 'w',
      objective: 'The b7 rook already cuts off the 7th rank. Deliver ladder checkmate on the 8th rank.',
      steps: [
        {
          acceptedUci: ['a2a8'],
          hint: 'Move the a2 rook to a8 to check the king on the back rank.',
        },
      ],
      successFeedback:
        'Ladder mate (Ra8#). The rook on b7 seals off the 7th rank while the a8 rook delivers mate.',
    },
  },
  {
    id: 'mate-scholars',
    categoryId: 'checkmates',
    title: "Scholar's Mate Pattern",
    description: 'Target the weak f7 square with queen and bishop coordination.',
    difficulty: 'beginner',
    estimatedMinutes: 3,
    completionType: 'exercise',
    explanation:
      'The f7 (and f2) pawn is only defended by the king at the start of the game, making it a frequent target. When a queen and bishop both aim at f7, capturing it delivers checkmate if undefended.',
    objectives: [
      'Identify the weak f7 square defended only by the king.',
      'Coordinate the queen and bishop to deliver checkmate.',
    ],
    exercise: {
      fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4',
      playerColor: 'w',
      objective: 'Deliver checkmate on f7 with your queen, supported by the c4 bishop.',
      steps: [
        {
          acceptedUci: ['h5f7'],
          hint: 'Capture the f7 pawn with your queen on h5.',
        },
      ],
      successFeedback:
        "Scholar's Mate (Qxf7#). The c4 bishop protects the queen, so the Black king cannot capture it.",
    },
  },

  // F. Basic Endgames
  {
    id: 'end-opposition-promotion',
    categoryId: 'endgames',
    title: 'King Opposition & Promotion',
    description: 'Outflank the defending king to escort a pawn to promotion.',
    difficulty: 'intermediate',
    estimatedMinutes: 5,
    completionType: 'exercise',
    explanation:
      'In king-and-pawn endgames, your king must often lead the way for the pawn. Stepping your king ahead and to the side of the pawn controls the key promotion squares so the defending king cannot block the pawn.',
    objectives: [
      'Place your king ahead of the pawn to control promotion squares.',
      'Clear the path for pawn promotion.',
    ],
    exercise: {
      fen: '4k3/8/4P3/4K3/8/8/8/8 w - - 0 1',
      playerColor: 'w',
      objective: 'Move your king to d6 or f6 to outflank Black and support the e-pawn to promotion.',
      steps: [
        {
          acceptedUci: ['e5d6', 'e5f6'],
          hint: 'Advance the White king to d6 or f6 alongside the e6 pawn.',
        },
      ],
      successFeedback:
        'Correct. Stepping up to d6 or f6 controls the e7/e8 promotion squares so the e6 pawn can advance.',
    },
  },
  {
    id: 'end-king-rook-mate',
    categoryId: 'endgames',
    title: 'King & Rook Checkmate',
    description: 'Coordinate king opposition and a rook check on the edge of the board.',
    difficulty: 'intermediate',
    estimatedMinutes: 4,
    completionType: 'exercise',
    explanation:
      'A king and rook can always force checkmate against a lone king once the defending king is confined to the edge of the board. Place your king directly opposite the defending king to take away its three escape squares, then deliver mate along the edge with the rook.',
    objectives: [
      'Use your king to cover the escape squares in front of the defending king.',
      'Deliver checkmate along the back rank with the rook.',
    ],
    exercise: {
      fen: '4k3/8/4K3/8/8/8/8/R7 w - - 0 1',
      playerColor: 'w',
      objective: 'Your king on e6 already traps the Black king on e8. Deliver checkmate with the rook.',
      steps: [
        {
          acceptedUci: ['a1a8'],
          hint: 'Move your rook from a1 to a8 to checkmate the trapped king.',
        },
      ],
      successFeedback:
        'Checkmate (Ra8#). The e6 king covers d7, e7, and f7 while the rook delivers mate on the 8th rank.',
    },
  },
] as const;
