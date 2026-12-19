// Une tenue change les couleurs du costume, jamais sa coupe : elle va à tout le monde.
export function habit(A, couleurs) { for (const k in couleurs) { if (k === 'cape' && typeof A.voile === 'string' && A.voile[0] === '#') A.voile = couleurs[k]; if (typeof A[k] === 'string' && A[k][0] === '#' || ['tissu', 'second'].includes(k)) A[k] = couleurs[k]; } return A; }
