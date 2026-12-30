// Accès aux données partagé par loyer1, echange1 et echange2.
// Pour activer la base en ligne : exécuter supabase-setup.sql, puis renseigner ces deux valeurs.
const SUPABASE_URL = '';
const SUPABASE_ANON_KEY = '';

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escapeHtml = (value) => value.replace(/[&<>"']/g, (c) => ESCAPES[c]);

// Les annonces viennent d'autres visiteurs : à échapper avant tout innerHTML.
export const escapeRow = (row) =>
    Object.fromEntries(Object.entries(row).map(([k, v]) => [k, typeof v === 'string' ? escapeHtml(v) : v]));

const demoRow = (row) => ({
    id: crypto.randomUUID(), user_id: 'demo', nom: '(exemple)', numero: '06 00 00 00 00',
    created_at: new Date().toISOString(), ...row,
});
const demoData = () => ({
    campus_swaps: [demoRow({ prenom: 'Salma', niveau: '3IIR', ville: 'RABAT', classe: 'AGDAL 1', campusdesire: 'HASSAN' })],
    group_swaps: [demoRow({ prenom: 'Yassine', niveau: '4IIR', ville: 'CASABLANCA', campus: 'MAARIF', groupe_actuel: 'G1', groupe_souhaite: 'G3' })],
    logements: [demoRow({ prenom: 'Imane', niveau: '2IIR', ville: 'RABAT', campus: 'SOUISSI', prix: 1800, type_logement: 'Appartement', description: 'Chambre dans une colocation proche du campus.' })],
});

// Même interface que supabase-js pour les appels utilisés ici, avec stockage dans le navigateur.
function createDemoClient() {
    const KEY = 'connect_demo';
    const db = JSON.parse(localStorage.getItem(KEY)) ?? demoData();
    const listeners = [];
    const commit = (table, eventType, change) => {
        localStorage.setItem(KEY, JSON.stringify(db));
        listeners.filter((l) => l.table === table && ['*', eventType].includes(l.event)).forEach((l) => l.callback(change));
    };
    const query = (table, run) => {
        const filters = [];
        const q = {
            eq(column, value) { filters.push((row) => String(row[column]) === String(value)); return q; },
            order: () => q, // les nouvelles lignes sont déjà ajoutées en tête
            then: (resolve, reject) => Promise.resolve().then(() => run((row) => filters.every((f) => f(row)))).then(resolve, reject),
        };
        return q;
    };
    const channel = {
        on(_type, { event, table }, callback) { listeners.push({ event, table, callback }); return channel; },
        subscribe: () => channel,
    };
    return {
        from: (table) => ({
            select: () => query(table, (match) => {
                const data = db[table].filter(match);
                return { data, count: data.length, error: null };
            }),
            insert: async (rows) => {
                rows.forEach((row) => {
                    const added = { ...row, id: crypto.randomUUID(), created_at: new Date().toISOString() };
                    db[table].unshift(added);
                    commit(table, 'INSERT', { new: added });
                });
                return { error: null };
            },
            delete: () => query(table, (match) => {
                const removed = db[table].filter(match);
                db[table] = db[table].filter((row) => !match(row));
                removed.forEach((old) => commit(table, 'DELETE', { old }));
                return { error: null };
            }),
        }),
        channel: () => channel,
    };
}

let client;
let userId;
if (SUPABASE_URL) {
    const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
    client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    // Session anonyme : le serveur connaît l'auteur, seul lui peut supprimer son annonce.
    let { data: { session } } = await client.auth.getSession();
    if (!session) ({ data: { session } } = await client.auth.signInAnonymously());
    userId = session?.user.id;
} else {
    client = createDemoClient();
    userId = localStorage.getItem('myUserId') || crypto.randomUUID();
    localStorage.setItem('myUserId', userId);
    const note = document.createElement('p');
    note.setAttribute('role', 'status');
    note.className = 'bg-amber-100 text-amber-900 text-center text-sm p-3 rounded-lg mb-4';
    note.textContent = 'Mode démo : vos annonces restent dans ce navigateur et ne sont pas visibles par les autres étudiants.';
    document.getElementById('status-message').before(note);
}

export const supabase = client;
export const myUserId = userId;
