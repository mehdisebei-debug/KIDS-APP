import { createServer, type IncomingMessage, type Server, type ServerResponse } from 'node:http'

// Faux Supabase pour les tests e2e : un petit serveur HTTP qui imite l'API REST (PostgREST).
// Le serveur Next de test lit ici au lieu de la vraie base : les tests sont identiques en local
// et en CI (aucun secret) et chaque scénario choisit ses données sans rien écrire en base.
// Seuls les opérateurs utilisés par l'app sont imités ; tout autre renvoie une erreur 400
// explicite, pour qu'un filtre ignoré ne fasse jamais passer un test à tort.

export const FAKE_SUPABASE_PORT = 3101
export const FAKE_SUPABASE_URL = `http://localhost:${FAKE_SUPABASE_PORT}`
export const FAKE_ANON_KEY = 'cle-anon-de-test'
export const FAKE_SERVICE_ROLE_KEY = 'cle-service-role-de-test'

type Row = Record<string, unknown>

interface ReceivedRequest {
  table: string
  apiKey: string
  params: URLSearchParams
}

const RESERVED_PARAMS = ['select', 'order', 'limit']

export class FakeSupabase {
  tables: Record<string, Row[]> = {}
  brokenTables = new Set<string>()
  requests: ReceivedRequest[] = []
  private server: Server | null = null

  reset() {
    this.tables = { activities: [], activities_drafts: [], events: [] }
    this.brokenTables.clear()
    this.requests = []
  }

  async start() {
    this.reset()
    const server = createServer((req, res) => this.handle(req, res))
    await new Promise<void>((resolve, reject) => {
      server.once('error', reject)
      server.listen(FAKE_SUPABASE_PORT, resolve)
    })
    this.server = server
  }

  async stop() {
    const server = this.server
    if (!server) return
    server.closeAllConnections()
    await new Promise<void>((resolve) => server.close(() => resolve()))
  }

  private handle(req: IncomingMessage, res: ServerResponse) {
    const url = new URL(req.url ?? '/', FAKE_SUPABASE_URL)
    const table = url.pathname.replace('/rest/v1/', '')
    this.requests.push({ table, apiKey: String(req.headers.apikey), params: url.searchParams })

    const send = (status: number, body: unknown) => {
      res.writeHead(status, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify(body))
    }

    if (this.brokenTables.has(table)) return send(500, { message: 'panne simulée' })
    if (!(table in this.tables)) return send(404, { message: `table inconnue : ${table}` })

    try {
      send(200, query(this.tables[table], url.searchParams))
    } catch (error) {
      send(400, { message: error instanceof Error ? error.message : 'requête invalide' })
    }
  }
}

function query(rows: Row[], params: URLSearchParams): Row[] {
  let result = [...rows]

  params.forEach((filter, column) => {
    if (RESERVED_PARAMS.includes(column)) return
    const [operator, ...rest] = filter.split('.')
    const expected = rest.join('.')
    result = result.filter((row) => matches(row[column], operator, expected))
  })

  const order = params.get('order')
  if (order) {
    const criteria = order.split(',').map((item) => item.split('.'))
    result.sort((a, b) => {
      for (const [column, direction] of criteria) {
        const diff = compare(a[column], b[column])
        if (diff !== 0) return direction === 'desc' ? -diff : diff
      }
      return 0
    })
  }

  const limit = params.get('limit')
  return limit ? result.slice(0, Number(limit)) : result
}

function matches(value: unknown, operator: string, expected: string): boolean {
  if (value === null || value === undefined) return false
  const diff = compare(value, typeof value === 'number' ? Number(expected) : expected)
  if (operator === 'eq') return diff === 0
  if (operator === 'gte') return diff >= 0
  if (operator === 'lte') return diff <= 0
  throw new Error(`opérateur non imité par le faux Supabase : ${operator}`)
}

function compare(a: unknown, b: unknown): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b
  return String(a).localeCompare(String(b))
}
