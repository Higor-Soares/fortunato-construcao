/**
 * Fortunato - Camada de Dados integrada ao Supabase SDK (@supabase/supabase-js v2)
 * Tabela: grupo-fortunato | Bucket Storage: fortunato-image
 *
 * Compatível tanto com o esquema básico da tabela (id, created_at, titulo, descricao, imagem_url)
 * quanto com o esquema completo (location, categories, tags, specs, photos, published, sort_order).
 */
import { supabase, BUCKET_NAME, TABLE_NAME, SETTINGS_TABLE } from './supabase-config.js';

const DB_NAME = 'FortunatoPortfolioDB';
const DB_VERSION = 1;
const STORE_NAME = 'kv';
const PROJECTS_KEY = 'projects_v1';
const AUTH_KEY = 'admin_auth_v1';
const LS_PROJECTS_KEY = 'fortunato_projects_v1';
const LS_AUTH_KEY = 'fortunato_admin_auth_v1';

// Senha padrão inicial: fortunato2026 (pode ser alterada no painel Admin)
const DEFAULT_PASSWORD_PLAIN = 'fortunato2026';

const CATEGORIES = [
    { slug: 'pele-de-vidro', label: 'Pele de Vidro', pillClass: 'pill-cyan' },
    { slug: 'acm', label: 'Revestimento ACM', pillClass: 'pill-blue' },
    { slug: 'esquadrias', label: 'Esquadrias', pillClass: 'pill-cyan' },
    { slug: 'guarda-corpo', label: 'Guarda-Corpos', pillClass: 'pill-blue' },
    { slug: 'fachadas', label: 'Fachadas', pillClass: 'pill-cyan' },
    { slug: 'acabamento', label: 'Acabamento', pillClass: 'pill-blue' }
];

const DEFAULT_PROJECTS = [
    {
        id: 'proj-mercado-livre',
        title: 'Mercado Livre — Centro de Distribuição Logístico',
        location: 'Franco da Rocha / SP',
        categories: ['pele-de-vidro', 'acm'],
        tags: [
            { label: 'Pele de Vidro Glazing', variant: 'pill-cyan' },
            { label: 'Revestimento ACM', variant: 'pill-blue' }
        ],
        description:
            'Execução de fachada estrutural glazing em panos de vidro refletivo temperado combinados com placas de revestimento em alumínio composto (ACM). O projeto foi desenhado para proporcionar eficiência térmica superior, redução do ruído externo e alta durabilidade sob intempéries.',
        specs: [
            { label: 'Área Instalada', value: '4.500 m²' },
            { label: 'Tipo de Vidro', value: 'Refletivo Controle Solar 8mm' },
            { label: 'Perfileria', value: 'Alumínio Anodizado Linha Gold' },
            { label: 'Ano de Entrega', value: '2023' }
        ],
        whatsappMessage: 'Olá! Gostaria de um orçamento similar ao projeto Mercado Livre.',
        published: true,
        order: 0,
        photos: [
            {
                id: 'ph-ml-1',
                src: 'https://images.unsplash.com/photo-1529421300954-9c3a0c65b568?auto=format&fit=crop&w=1200&q=80',
                alt: 'Mercado Livre Fachada Principal',
                caption: 'Fachada Principal · Pele de Vidro Structural Glazing'
            },
            {
                id: 'ph-ml-2',
                src: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
                alt: 'Mercado Livre Vista Lateral ACM',
                caption: 'Detalhamento Lateral · Revestimento ACM Azul Cobalto'
            },
            {
                id: 'ph-ml-3',
                src: 'https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?auto=format&fit=crop&w=1200&q=80',
                alt: 'Mercado Livre Acesso Portaria',
                caption: 'Recepção e Entrada Administrativa'
            },
            {
                id: 'ph-ml-4',
                src: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
                alt: 'Mercado Livre Interior Vidros',
                caption: 'Visão Interna com Controle Térmico Solar'
            }
        ],
        createdAt: '2024-01-10T10:00:00.000Z',
        updatedAt: '2024-01-10T10:00:00.000Z'
    },
    {
        id: 'proj-bosch',
        title: 'Bosch Brasil — Edifício Administrativo',
        location: 'Campinas / SP',
        categories: ['acm', 'pele-de-vidro'],
        tags: [
            { label: 'Revestimento ACM', variant: 'pill-blue' },
            { label: 'Pele de Vidro', variant: 'pill-cyan' }
        ],
        description:
            'Retrofit e revestimento da fachada industrial e administrativa da fábrica com painéis de ACM de alta espessura e silicone estrutural de longa vida útil. A obra conferiu visual moderno e padrão industrial alemão de qualidade.',
        specs: [
            { label: 'Área Instalada', value: '3.200 m²' },
            { label: 'Material', value: 'ACM 4mm Núcleo Mineral' },
            { label: 'Fixação', value: 'Presilhas de Inox Ocultas' },
            { label: 'Ano de Entrega', value: '2023' }
        ],
        whatsappMessage: 'Olá! Gostaria de um orçamento similar ao projeto Bosch.',
        published: true,
        order: 1,
        photos: [
            {
                id: 'ph-bosch-1',
                src: 'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=1200&q=80',
                alt: 'Bosch Edifício Corporativo',
                caption: 'Edifício Corporativo · Revestimento ACM Cinza Metálico'
            },
            {
                id: 'ph-bosch-2',
                src: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
                alt: 'Bosch Detalhe ACM',
                caption: 'Encaixe e Acabamento Oculto em Alumínio'
            },
            {
                id: 'ph-bosch-3',
                src: 'https://images.unsplash.com/photo-1541888946425-d0fbb186a5b3?auto=format&fit=crop&w=1200&q=80',
                alt: 'Bosch Entrada com Marquesina',
                caption: 'Marquesina e Fachada Principal'
            }
        ],
        createdAt: '2024-01-11T10:00:00.000Z',
        updatedAt: '2024-01-11T10:00:00.000Z'
    },
    {
        id: 'proj-terminal-aeroporto',
        title: 'Terminal Aeroportuário Internacional',
        location: 'Guarulhos / SP',
        categories: ['acm', 'esquadrias'],
        tags: [
            { label: 'Revestimento ACM', variant: 'pill-blue' },
            { label: 'Esquadrias de Alumínio', variant: 'pill-cyan' }
        ],
        description:
            'Revestimento e vedação técnica em áreas operacionais de embarque. Caixilharia especial sob medida com vidros laminados acústicos quádruplos para atenuar ruídos de turbinas de aeronaves.',
        specs: [
            { label: 'Área Instalada', value: '6.000 m²' },
            { label: 'Atenuação Acústica', value: '42 dB RW' },
            { label: 'Estrutura', value: 'Alumínio Reforçado Inox' },
            { label: 'Ano de Entrega', value: '2022' }
        ],
        whatsappMessage: 'Olá! Gostaria de um orçamento similar ao projeto Terminal Aeroporto.',
        published: true,
        order: 2,
        photos: [
            {
                id: 'ph-aero-1',
                src: 'https://images.unsplash.com/photo-1526045612212-70caf35c14df?auto=format&fit=crop&w=1200&q=80',
                alt: 'Terminal Aeroporto',
                caption: 'Terminal Aeroportuário · Fachada em ACM e Caixilharia'
            },
            {
                id: 'ph-aero-2',
                src: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
                alt: 'Esquadrias Aeroporto',
                caption: 'Esquadrias Especiais de Alto Isolamento Acústico'
            },
            {
                id: 'ph-aero-3',
                src: 'https://images.unsplash.com/photo-1529421300954-9c3a0c65b568?auto=format&fit=crop&w=1200&q=80',
                alt: 'Visão Geral Terminal',
                caption: 'Visão Geral do Terminal de Operações'
            }
        ],
        createdAt: '2024-01-12T10:00:00.000Z',
        updatedAt: '2024-01-12T10:00:00.000Z'
    },
    {
        id: 'proj-residencia-alphaville',
        title: 'Residência de Alto Padrão — Alphaville',
        location: 'São Paulo / SP',
        categories: ['guarda-corpo', 'esquadrias'],
        tags: [
            { label: 'Guarda-Corpos de Vidro', variant: 'pill-cyan' },
            { label: 'Esquadrias Minimalistas', variant: 'pill-blue' }
        ],
        description:
            'Projeto residencial refinado com guarda-corpos autoportantes sem colunas aparentes, embutidos em perfil de alumínio estrutural de piso. Conta também com esquadrias pretas minimalistas de grandes vãos na integração de ambientes.',
        specs: [
            { label: 'Área Instalada', value: '850 m²' },
            { label: 'Vidro', value: 'Temperado-Laminado 16mm Extra Clear' },
            { label: 'Fixação', value: 'Perfil Embutido Inox 316' },
            { label: 'Ano de Entrega', value: '2024' }
        ],
        whatsappMessage: 'Olá! Gostaria de um orçamento similar ao projeto Residência Alphaville.',
        published: true,
        order: 3,
        photos: [
            {
                id: 'ph-alpha-1',
                src: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
                alt: 'Residência Alphaville',
                caption: 'Residência de Luxo · Guarda-Corpos Autoportantes em Vidro'
            },
            {
                id: 'ph-alpha-2',
                src: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
                alt: 'Sacada Vidro Alphaville',
                caption: 'Sacada Gourmet e Varanda Panorâmica'
            },
            {
                id: 'ph-alpha-3',
                src: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
                alt: 'Esquadrias Pretas Alphaville',
                caption: 'Esquadrias Minimalistas de Alumínio Preto Matte'
            }
        ],
        createdAt: '2024-01-13T10:00:00.000Z',
        updatedAt: '2024-01-13T10:00:00.000Z'
    }
];

const connectionStatus = {
    mode: 'connecting', // 'supabase' | 'local' | 'connecting'
    schemaMode: 'full', // 'full' | 'basic'
    photoStorage: 'auto', // 'supabase-storage' | 'database-inline' | 'local' | 'auto'
    lastError: null
};

function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
}

function generateId(prefix) {
    return (
        prefix +
        '-' +
        Date.now().toString(36) +
        '-' +
        Math.random().toString(36).slice(2, 8)
    );
}

function isMissingColumnError(err) {
    if (!err) return false;
    const code = String(err.code || '');
    const msg = String(err.message || '').toLowerCase();
    return (
        code === 'PGRST204' ||
        code === '42703' ||
        msg.includes('column') ||
        msg.includes('schema cache')
    );
}

/**
 * SHA-256 em JS puro
 */
function sha256(str) {
    const rightRotate = (value, amount) => (value >>> amount) | (value << (32 - amount));
    const mathPow = Math.pow;
    const maxWord = mathPow(2, 32);
    let result = '';

    const words = [];
    let hash = sha256.h || [];
    let k = sha256.k || [];
    let primeCounter = k.length;

    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
        if (!isComposite[candidate]) {
            for (let i = 0; i < 313; i += candidate) {
                isComposite[i] = candidate;
            }
            hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
            k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
        }
    }
    sha256.h = hash;
    sha256.k = k;

    hash = hash.slice(0, 8);
    const rawBytes =
        typeof TextEncoder !== 'undefined'
            ? Array.from(new TextEncoder().encode(str))
            : Array.from(str).map(c => c.charCodeAt(0) & 0xff);
    const realBitLen = rawBytes.length * 8;
    const bytes = rawBytes.slice();
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);

    for (let i = 0; i < bytes.length; i++) {
        words[i >> 2] |= bytes[i] << ((3 - (i % 4)) * 8);
    }
    words[words.length] = (realBitLen / maxWord) | 0;
    words[words.length] = realBitLen | 0;

    for (let j = 0; j < words.length;) {
        const w = words.slice(j, (j += 16));
        const oldHash = hash.slice(0);

        for (let i = 0; i < 64; i++) {
            const w15 = w[i - 15];
            const w2 = w[i - 2];

            const a = hash[0];
            const e = hash[4];
            const temp1 =
                hash[7] +
                (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
                ((e & hash[5]) ^ (~e & hash[6])) +
                k[i] +
                (w[i] =
                    i < 16
                        ? w[i]
                        : (w[i - 16] +
                              (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                              w[i - 7] +
                              (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                          0);

            const temp2 =
                (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
                ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));

            hash = [(temp1 + temp2) | 0].concat(hash);
            hash[4] = (hash[4] + temp1) | 0;
            hash.pop();
        }

        for (let i = 0; i < 8; i++) {
            hash[i] = (hash[i] + oldHash[i]) | 0;
        }
    }

    for (let i = 0; i < 8; i++) {
        for (let j = 3; j + 1; j--) {
            const b = (hash[i] >> (j * 8)) & 255;
            result += (b < 16 ? '0' : '') + b.toString(16);
        }
    }
    return result;
}

// ==================== CACHE LOCAL (IndexedDB + localStorage) ====================
let dbPromise = null;

function openDB() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise((resolve, reject) => {
        if (!('indexedDB' in window)) {
            reject(new Error('IndexedDB indisponível'));
            return;
        }
        const req = window.indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = (event) => {
            const idb = event.target.result;
            if (!idb.objectStoreNames.contains(STORE_NAME)) {
                idb.createObjectStore(STORE_NAME);
            }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error || new Error('Erro ao abrir IndexedDB'));
    });
    return dbPromise;
}

async function localGet(key, lsFallbackKey) {
    try {
        const idb = await openDB();
        const val = await new Promise((resolve, reject) => {
            const tx = idb.transaction(STORE_NAME, 'readonly');
            const store = tx.objectStore(STORE_NAME);
            const req = store.get(key);
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
        if (val !== undefined) return val;
    } catch {
        // fallback localStorage
    }

    try {
        const raw = window.localStorage.getItem(lsFallbackKey);
        return raw ? JSON.parse(raw) : undefined;
    } catch {
        return undefined;
    }
}

async function localSet(key, value, lsFallbackKey) {
    try {
        const idb = await openDB();
        await new Promise((resolve, reject) => {
            const tx = idb.transaction(STORE_NAME, 'readwrite');
            const store = tx.objectStore(STORE_NAME);
            const req = store.put(value, key);
            req.onsuccess = () => resolve();
            req.onerror = () => reject(req.error);
        });
    } catch {
        // ignora erro local
    }

    try {
        window.localStorage.setItem(lsFallbackKey, JSON.stringify(value));
    } catch {
        // ignora cota localStorage
    }
}

// ==================== NORMALIZAÇÃO E MAPEAMENTO DB ====================
function normalizeProject(proj, index) {
    const now = new Date().toISOString();
    const categories = Array.isArray(proj.categories) ? proj.categories.filter(Boolean) : [];
    let tags = Array.isArray(proj.tags) ? proj.tags.filter(t => t && t.label) : [];
    if (tags.length === 0 && categories.length > 0) {
        tags = categories.map((slug, idx) => {
            const cat = CATEGORIES.find(c => c.slug === slug);
            return {
                label: cat ? cat.label : slug,
                variant: cat ? cat.pillClass : idx % 2 === 0 ? 'pill-cyan' : 'pill-blue'
            };
        });
    }

    const normalized = {
        id: proj.id || generateId('proj'),
        title: String(proj.title || proj.titulo || 'Obra sem título').trim(),
        location: String(proj.location || '').trim(),
        categories,
        tags,
        description: String(proj.description || proj.descricao || '').trim(),
        specs: Array.isArray(proj.specs)
            ? proj.specs
                  .filter(s => s && (String(s.label || '').trim() || String(s.value || '').trim()))
                  .map(s => ({
                      label: String(s.label || '').trim(),
                      value: String(s.value || '').trim()
                  }))
            : [],
        whatsappMessage:
            String(proj.whatsappMessage || '').trim() ||
            `Olá! Gostaria de um orçamento similar ao projeto ${String(proj.title || proj.titulo || '').trim()}.`,
        published: proj.published !== false,
        order: typeof proj.order === 'number' ? proj.order : index,
        photos: Array.isArray(proj.photos)
            ? proj.photos
                  .filter(p => p && p.src)
                  .map((p, pIdx) => {
                      const clean = {
                          id: p.id || generateId('ph'),
                          src: String(p.src),
                          alt: String(p.alt || proj.title || proj.titulo || `Foto ${pIdx + 1}`).trim(),
                          caption: String(p.caption || '').trim()
                      };
                      if (p.storagePath) clean.storagePath = String(p.storagePath);
                      return clean;
                  })
            : [],
        createdAt: proj.createdAt || now,
        updatedAt: now
    };

    if (proj.dbId !== undefined && proj.dbId !== null) {
        normalized.dbId = proj.dbId;
    }
    return normalized;
}

/**
 * Payload completo (compatível tanto com `titulo/descricao/imagem_url` quanto com os campos completos)
 */
function toFullDbRow(proj) {
    const coverUrl = proj.photos && proj.photos.length > 0 ? proj.photos[0].src : '';
    return {
        project_key: proj.id,
        titulo: proj.title,
        descricao: proj.description || '',
        imagem_url: coverUrl,
        title: proj.title,
        location: proj.location || '',
        categories: proj.categories || [],
        tags: proj.tags || [],
        description: proj.description || '',
        specs: proj.specs || [],
        whatsapp_message: proj.whatsappMessage || '',
        published: proj.published !== false,
        sort_order: typeof proj.order === 'number' ? proj.order : 0,
        photos: proj.photos || [],
        updated_at: proj.updatedAt || new Date().toISOString()
    };
}

/**
 * Payload básico para a tabela `grupo-fortunato` caso ela só tenha (titulo, descricao, imagem_url)
 */
function toBasicDbRow(proj) {
    const coverUrl = proj.photos && proj.photos.length > 0 ? proj.photos[0].src : '';
    return {
        titulo: proj.title,
        descricao: proj.description || '',
        imagem_url: coverUrl
    };
}

function fromDbRow(row, index) {
    const titulo = row.title || row.titulo || 'Obra sem título';
    const descricao = row.description || row.descricao || '';
    let photos = Array.isArray(row.photos) ? row.photos : [];
    if (photos.length === 0 && row.imagem_url) {
        photos = [
            {
                id: `ph-${row.id}`,
                src: row.imagem_url,
                alt: titulo,
                caption: ''
            }
        ];
    }

    return normalizeProject(
        {
            dbId: row.id,
            id: row.project_key || String(row.id),
            title: titulo,
            location: row.location || '',
            categories: Array.isArray(row.categories) ? row.categories : [],
            tags: Array.isArray(row.tags) ? row.tags : [],
            description: descricao,
            specs: Array.isArray(row.specs) ? row.specs : [],
            whatsappMessage: row.whatsapp_message || '',
            published: row.published !== false,
            order: typeof row.sort_order === 'number' ? row.sort_order : index,
            photos,
            createdAt: row.created_at,
            updatedAt: row.updated_at || row.created_at
        },
        index
    );
}

// ==================== COMPRESSÃO E UPLOAD NO BUCKET fortunato-image ====================
function dataUrlToBlob(dataUrl) {
    const parts = dataUrl.split(',');
    const mimeMatch = parts[0].match(/:(.*?);/);
    const mime = mimeMatch ? mimeMatch[1] : 'image/jpeg';
    const binary = atob(parts[1]);
    const arr = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        arr[i] = binary.charCodeAt(i);
    }
    return new Blob([arr], { type: mime });
}

function compressImageFile(file, options = {}) {
    const { maxWidth = 1400, maxHeight = 1050, quality = 0.82 } = options;
    return new Promise((resolve, reject) => {
        if (!file || !file.type.startsWith('image/')) {
            reject(new Error('Arquivo selecionado não é uma imagem válida.'));
            return;
        }
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Erro ao ler arquivo de imagem.'));
        reader.onload = () => {
            const img = new Image();
            img.onerror = () => reject(new Error('Não foi possível decodificar a imagem.'));
            img.onload = () => {
                let { width, height } = img;
                const ratio = Math.min(1, maxWidth / width, maxHeight / height);
                width = Math.round(width * ratio);
                height = Math.round(height * ratio);

                const canvas = document.createElement('canvas');
                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);

                let mime = 'image/webp';
                let dataUrl = canvas.toDataURL('image/webp', quality);
                if (!dataUrl.startsWith('data:image/webp')) {
                    mime = 'image/jpeg';
                    dataUrl = canvas.toDataURL('image/jpeg', quality);
                }
                const blob = dataUrlToBlob(dataUrl);
                resolve({
                    dataUrl,
                    blob,
                    mime,
                    width,
                    height,
                    estimatedKB: Math.round(blob.size / 1024)
                });
            };
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

async function uploadPhotoFile(file, projectId, defaultAlt = '') {
    const compressed = await compressImageFile(file);
    const photoId = generateId('ph');
    const cleanName = file.name.replace(/\.[^/.]+$/, '').replace(/[-_]+/g, ' ');
    const alt = defaultAlt || cleanName || 'Foto da obra';
    const folder = String(projectId || 'geral').replace(/[^a-zA-Z0-9_-]/g, '');
    const ext = compressed.mime === 'image/webp' ? 'webp' : 'jpg';
    const objectPath = `${folder}/${photoId}.${ext}`;

    try {
        const { error: uploadError } = await supabase.storage
            .from(BUCKET_NAME)
            .upload(objectPath, compressed.blob, {
                contentType: compressed.mime,
                upsert: true
            });

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage
            .from(BUCKET_NAME)
            .getPublicUrl(objectPath);

        connectionStatus.photoStorage = 'supabase-storage';
        return {
            id: photoId,
            src: urlData.publicUrl,
            storagePath: objectPath,
            alt,
            caption: ''
        };
    } catch (storageErr) {
        console.warn(
            `[FortunatoStore] Bucket "${BUCKET_NAME}" indisponível, salvando imagem comprimida:`,
            storageErr.message
        );
        connectionStatus.photoStorage = 'database-inline';
        return {
            id: photoId,
            src: compressed.dataUrl,
            alt,
            caption: ''
        };
    }
}

function extractStoragePathFromUrl(url) {
    if (!url || typeof url !== 'string') return null;
    const marker = `/storage/v1/object/public/${BUCKET_NAME}/`;
    const idx = url.indexOf(marker);
    if (idx < 0) return null;
    const rawPath = url.slice(idx + marker.length).split('?')[0];
    return rawPath ? decodeURIComponent(rawPath) : null;
}

async function deletePhotoAsset(photo) {
    if (!photo) return;
    const targetPath = photo.storagePath || extractStoragePathFromUrl(photo.src);
    if (!targetPath) return;
    try {
        await supabase.storage.from(BUCKET_NAME).remove([targetPath]);
    } catch (err) {
        console.warn('[FortunatoStore] Não foi possível remover arquivo do Storage:', err.message);
    }
}

// ==================== ESCRITA ADAPTATIVA NO SUPABASE ====================
async function persistSingleProjectToSupabase(proj) {
    const isUpdate = proj.dbId !== undefined && proj.dbId !== null;

    const tryFull = async () => {
        const fullRow = toFullDbRow(proj);
        if (isUpdate) {
            return await supabase
                .from(TABLE_NAME)
                .update(fullRow)
                .eq('id', proj.dbId)
                .select()
                .single();
        }
        return await supabase
            .from(TABLE_NAME)
            .upsert(fullRow, { onConflict: 'project_key' })
            .select()
            .single();
    };

    const tryBasic = async () => {
        const basicRow = toBasicDbRow(proj);
        if (isUpdate) {
            return await supabase
                .from(TABLE_NAME)
                .update(basicRow)
                .eq('id', proj.dbId)
                .select()
                .single();
        }
        return await supabase
            .from(TABLE_NAME)
            .insert(basicRow)
            .select()
            .single();
    };

    let res = await tryFull();
    if (res.error && isMissingColumnError(res.error)) {
        connectionStatus.schemaMode = 'basic';
        res = await tryBasic();
    } else if (!res.error) {
        connectionStatus.schemaMode = 'full';
    }

    if (res.error) throw res.error;
    return res.data;
}

// ==================== REPOSITÓRIO DE OBRAS (tabela grupo-fortunato) ====================
async function getProjects(options = {}) {
    const { onlyPublished = false } = options;

    try {
        const { data: rows, error } = await supabase
            .from(TABLE_NAME)
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;

        connectionStatus.mode = 'supabase';
        connectionStatus.lastError = null;

        let projects = Array.isArray(rows) ? rows.map((r, idx) => fromDbRow(r, idx)) : [];

        // Se a tabela possuir `sort_order`, ordena por ele
        const hasSortOrder = Array.isArray(rows) && rows.some(r => typeof r.sort_order === 'number');
        if (hasSortOrder) {
            projects.sort((a, b) => a.order - b.order);
        }

        await localSet(PROJECTS_KEY, projects, LS_PROJECTS_KEY);
        return onlyPublished ? projects.filter(p => p.published !== false) : projects;
    } catch (err) {
        console.warn('[FortunatoStore] Supabase indisponível, usando cache local:', err.message);
        connectionStatus.mode = 'local';
        connectionStatus.lastError = err.message || 'Erro ao conectar ao Supabase';

        let localProjects = await localGet(PROJECTS_KEY, LS_PROJECTS_KEY);
        if (!Array.isArray(localProjects)) {
            localProjects = deepClone(DEFAULT_PROJECTS);
            await localSet(PROJECTS_KEY, localProjects, LS_PROJECTS_KEY);
        }
        localProjects = localProjects
            .map((p, idx) => ({ ...p, order: typeof p.order === 'number' ? p.order : idx }))
            .sort((a, b) => a.order - b.order);

        return onlyPublished ? localProjects.filter(p => p.published !== false) : localProjects;
    }
}

async function saveAllProjects(projects) {
    const normalized = projects.map((p, idx) => {
        const n = normalizeProject(p, idx);
        n.order = idx;
        return n;
    });

    try {
        const { data: existingRows, error: fetchErr } = await supabase
            .from(TABLE_NAME)
            .select('id, project_key');

        let existing = existingRows;
        if (fetchErr && isMissingColumnError(fetchErr)) {
            const fallbackFetch = await supabase.from(TABLE_NAME).select('id');
            if (fallbackFetch.error) throw fallbackFetch.error;
            existing = fallbackFetch.data;
        } else if (fetchErr) {
            throw fetchErr;
        }

        const keptDbIds = new Set(normalized.map(p => p.dbId).filter(v => v !== undefined && v !== null));
        const keptKeys = new Set(normalized.map(p => p.id));

        if (Array.isArray(existing)) {
            for (const row of existing) {
                const keep = keptDbIds.has(row.id) || (row.project_key && keptKeys.has(row.project_key));
                if (!keep) {
                    await supabase.from(TABLE_NAME).delete().eq('id', row.id);
                }
            }
        }

        for (let i = 0; i < normalized.length; i++) {
            const savedRow = await persistSingleProjectToSupabase(normalized[i]);
            if (savedRow && savedRow.id !== undefined) {
                normalized[i].dbId = savedRow.id;
                if (!savedRow.project_key) {
                    normalized[i].id = String(savedRow.id);
                }
            }
        }

        connectionStatus.mode = 'supabase';
        connectionStatus.lastError = null;
    } catch (err) {
        console.warn('[FortunatoStore] Erro ao sincronizar com Supabase, salvo localmente:', err.message);
        connectionStatus.mode = 'local';
        connectionStatus.lastError = err.message;
    }

    await localSet(PROJECTS_KEY, normalized, LS_PROJECTS_KEY);
    return normalized;
}

async function saveProject(projectData) {
    const projects = await getProjects();
    const existingIndex = projects.findIndex(p => p.id === projectData.id);
    let savedProject;

    if (existingIndex >= 0) {
        const existing = projects[existingIndex];
        savedProject = normalizeProject(
            {
                ...existing,
                ...projectData,
                dbId: existing.dbId,
                createdAt: existing.createdAt,
                order: existing.order
            },
            existingIndex
        );

        const keptIds = new Set((savedProject.photos || []).map(p => p.id));
        const removedPhotos = (existing.photos || []).filter(p => !keptIds.has(p.id));
        for (const removed of removedPhotos) {
            await deletePhotoAsset(removed);
        }

        projects[existingIndex] = savedProject;
    } else {
        savedProject = normalizeProject(
            {
                ...projectData,
                id: projectData.id || generateId('proj'),
                order: projects.length
            },
            projects.length
        );
        projects.push(savedProject);
    }

    try {
        const savedRow = await persistSingleProjectToSupabase(savedProject);
        if (savedRow && savedRow.id !== undefined) {
            savedProject.dbId = savedRow.id;
            if (!savedRow.project_key) {
                savedProject.id = String(savedRow.id);
            }
        }
        connectionStatus.mode = 'supabase';
        connectionStatus.lastError = null;
    } catch (err) {
        console.warn('[FortunatoStore] Erro ao salvar obra no Supabase, salvo localmente:', err.message);
        connectionStatus.mode = 'local';
        connectionStatus.lastError = err.message;
    }

    await localSet(PROJECTS_KEY, projects, LS_PROJECTS_KEY);
    return savedProject;
}

async function deleteProject(projectId) {
    const projects = await getProjects();
    const target = projects.find(p => p.id === projectId);
    if (target && Array.isArray(target.photos)) {
        for (const ph of target.photos) {
            await deletePhotoAsset(ph);
        }
    }

    const filtered = projects
        .filter(p => p.id !== projectId)
        .map((p, idx) => ({ ...p, order: idx }));

    try {
        if (target && target.dbId !== undefined && target.dbId !== null) {
            const { error: delErr } = await supabase
                .from(TABLE_NAME)
                .delete()
                .eq('id', target.dbId);
            if (delErr) throw delErr;
        } else {
            const { error: delErr } = await supabase
                .from(TABLE_NAME)
                .delete()
                .eq('project_key', projectId);
            if (delErr) throw delErr;
        }

        connectionStatus.mode = 'supabase';
        connectionStatus.lastError = null;
    } catch (err) {
        console.warn('[FortunatoStore] Erro ao excluir no Supabase, atualizado localmente:', err.message);
        connectionStatus.mode = 'local';
        connectionStatus.lastError = err.message;
    }

    await localSet(PROJECTS_KEY, filtered, LS_PROJECTS_KEY);
    return filtered;
}

async function reorderProject(projectId, direction) {
    const projects = await getProjects();
    const idx = projects.findIndex(p => p.id === projectId);
    if (idx < 0) return projects;
    const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
    if (targetIdx < 0 || targetIdx >= projects.length) return projects;
    const temp = projects[idx];
    projects[idx] = projects[targetIdx];
    projects[targetIdx] = temp;
    return await saveAllProjects(projects);
}

async function resetToDefaults() {
    const current = await getProjects();
    for (const proj of current) {
        for (const ph of proj.photos || []) {
            await deletePhotoAsset(ph);
        }
    }
    const defaults = deepClone(DEFAULT_PROJECTS);
    return await saveAllProjects(defaults);
}

async function fetchImageAsBlob(src) {
    if (src.startsWith('data:')) {
        const blob = dataUrlToBlob(src);
        return { blob, mime: blob.type || 'image/jpeg' };
    }
    const res = await fetch(src, { mode: 'cors' });
    if (!res.ok) {
        throw new Error(`HTTP ${res.status} ao baixar imagem`);
    }
    const blob = await res.blob();
    return { blob, mime: blob.type || 'image/jpeg' };
}

function extensionFromMime(mime) {
    if (!mime) return 'jpg';
    if (mime.includes('webp')) return 'webp';
    if (mime.includes('png')) return 'png';
    if (mime.includes('gif')) return 'gif';
    return 'jpg';
}

/**
 * Envia todas as obras (ou as 4 obras iniciais caso o banco esteja vazio)
 * e faz upload de todas as fotos para o bucket `fortunato-image` + tabela `grupo-fortunato`.
 */
async function migrateAllImagesToSupabase(options = {}) {
    const { includeDefaultsIfEmpty = true, onProgress } = options;

    let projects = await getProjects();
    if (projects.length === 0 && includeDefaultsIfEmpty) {
        projects = deepClone(DEFAULT_PROJECTS);
    }

    const totalPhotos = projects.reduce((sum, p) => sum + (p.photos ? p.photos.length : 0), 0);
    let processedPhotos = 0;
    let uploadedPhotos = 0;
    let skippedPhotos = 0;
    let failedPhotos = 0;
    let savedProjects = 0;
    const errors = [];

    const bucketPublicPrefix = `/storage/v1/object/public/${BUCKET_NAME}/`;

    for (let pIdx = 0; pIdx < projects.length; pIdx++) {
        const proj = normalizeProject(projects[pIdx], pIdx);
        proj.order = pIdx;
        const folder = String(proj.id || `obra-${pIdx + 1}`).replace(/[^a-zA-Z0-9_-]/g, '');

        const updatedPhotos = [];
        for (let fIdx = 0; fIdx < (proj.photos || []).length; fIdx++) {
            const photo = { ...proj.photos[fIdx] };
            processedPhotos++;

            if (typeof onProgress === 'function') {
                onProgress({
                    current: processedPhotos,
                    total: totalPhotos,
                    projectTitle: proj.title,
                    text: `Enviando foto ${processedPhotos} de ${totalPhotos} — ${proj.title}`
                });
            }

            // Se já está no bucket fortunato-image, não envia novamente
            if (photo.src && photo.src.includes(bucketPublicPrefix)) {
                skippedPhotos++;
                updatedPhotos.push(photo);
                continue;
            }

            try {
                const { blob, mime } = await fetchImageAsBlob(photo.src);
                const ext = extensionFromMime(mime);
                const photoId = (photo.id || generateId('ph')).replace(/[^a-zA-Z0-9_-]/g, '');
                const objectPath = `${folder}/${photoId}.${ext}`;

                const { error: uploadError } = await supabase.storage
                    .from(BUCKET_NAME)
                    .upload(objectPath, blob, {
                        contentType: mime,
                        upsert: true
                    });

                if (uploadError) throw uploadError;

                const { data: urlData } = supabase.storage
                    .from(BUCKET_NAME)
                    .getPublicUrl(objectPath);

                photo.src = urlData.publicUrl;
                photo.storagePath = objectPath;
                uploadedPhotos++;
                connectionStatus.photoStorage = 'supabase-storage';
            } catch (err) {
                failedPhotos++;
                errors.push(`${proj.title} (foto ${fIdx + 1}): ${err.message}`);
            }

            updatedPhotos.push(photo);
        }

        proj.photos = updatedPhotos;

        try {
            const savedRow = await persistSingleProjectToSupabase(proj);
            if (savedRow && savedRow.id !== undefined) {
                proj.dbId = savedRow.id;
                if (!savedRow.project_key) {
                    proj.id = String(savedRow.id);
                }
            }
            savedProjects++;
            connectionStatus.mode = 'supabase';
            connectionStatus.lastError = null;
        } catch (err) {
            errors.push(`Salvar obra "${proj.title}": ${err.message}`);
            connectionStatus.mode = 'local';
            connectionStatus.lastError = err.message;
        }

        projects[pIdx] = proj;
    }

    await localSet(PROJECTS_KEY, projects, LS_PROJECTS_KEY);

    return {
        totalProjects: projects.length,
        savedProjects,
        totalPhotos,
        uploadedPhotos,
        skippedPhotos,
        failedPhotos,
        schemaMode: connectionStatus.schemaMode,
        errors
    };
}

async function syncToSupabase() {
    const localProjects = await localGet(PROJECTS_KEY, LS_PROJECTS_KEY);
    const list =
        Array.isArray(localProjects) && localProjects.length > 0
            ? localProjects
            : await getProjects();
    return await saveAllProjects(list);
}

// ==================== AUTENTICAÇÃO (Supabase Auth: e-mail e senha) ====================
async function getSession() {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    return data.session;
}

async function signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({
        email: String(email || '').trim(),
        password: String(password || '')
    });
    if (error) throw error;
    return data.session;
}

async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
}

async function changePassword(currentPassword, newPassword) {
    if (!newPassword || newPassword.length < 6) {
        throw new Error('A nova senha deve ter pelo menos 6 caracteres.');
    }
    const session = await getSession();
    if (!session || !session.user || !session.user.email) {
        throw new Error('Sessão expirada. Faça login novamente.');
    }

    // Revalida a senha atual antes de alterar
    const { error: reauthErr } = await supabase.auth.signInWithPassword({
        email: session.user.email,
        password: String(currentPassword || '')
    });
    if (reauthErr) {
        throw new Error('A senha atual está incorreta.');
    }

    const { error: updateErr } = await supabase.auth.updateUser({
        password: newPassword
    });
    if (updateErr) {
        throw new Error(updateErr.message || 'Erro ao atualizar a senha.');
    }
    return true;
}

async function getStorageStats(projectsOverride) {
    const projects = Array.isArray(projectsOverride) ? projectsOverride : await getProjects();
    const totalPhotos = projects.reduce((acc, p) => acc + (p.photos ? p.photos.length : 0), 0);
    const publishedCount = projects.filter(p => p.published !== false).length;
    const approxBytes = new Blob([JSON.stringify(projects)]).size;
    return {
        totalProjects: projects.length,
        publishedProjects: publishedCount,
        draftProjects: projects.length - publishedCount,
        totalPhotos,
        approxKB: Math.round(approxBytes / 1024),
        approxMB: (approxBytes / (1024 * 1024)).toFixed(2)
    };
}

function getConnectionStatus() {
    return { ...connectionStatus };
}

async function exportBackup() {
    const projects = await getProjects();
    return {
        app: 'Fortunato Portfolio Admin',
        schemaVersion: 2,
        exportedAt: new Date().toISOString(),
        projects
    };
}

async function importBackup(jsonData) {
    if (!jsonData || !Array.isArray(jsonData.projects)) {
        throw new Error('Arquivo de backup inválido: campo "projects" não encontrado.');
    }
    return await saveAllProjects(jsonData.projects);
}

export const FortunatoStore = {
    CATEGORIES,
    DEFAULT_PASSWORD_PLAIN,
    generateId,
    getProjects,
    saveProject,
    saveAllProjects,
    deleteProject,
    reorderProject,
    resetToDefaults,
    syncToSupabase,
    migrateAllImagesToSupabase,
    compressImageFile,
    uploadPhotoFile,
    deletePhotoAsset,
    getSession,
    signIn,
    signOut,
    changePassword,
    getStorageStats,
    getConnectionStatus,
    exportBackup,
    importBackup
};

window.FortunatoStore = FortunatoStore;
