import type { Agent, Article, Requester, Ticket, TicketMessage } from './types'

const PEOPLE = ['1500648767791-00dcc994a43e', '1494790108377-be9c29b29330', '1507003211169-0a1dd7228f2d', '1438761681033-6461ffad8d80', '1633332755192-727a05c4013d', '1573496359142-b8d87734a5a2']
function imgHash(s: string): number { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; }
function unsplash(id: string, w: number, h: number): string { return `https://images.unsplash.com/photo-${id}?w=${w}&h=${h}&fit=crop&q=70&auto=format`; }
const av = (seed: number) => unsplash(PEOPLE[imgHash('person-' + seed) % PEOPLE.length], 96, 96)

// Time helpers — tickets reference "now" so SLA badges and timestamps stay live.
const now = new Date()
const hoursAgo = (h: number) => new Date(now.getTime() - h * 3600_000).toISOString()
const hoursFromNow = (h: number) => new Date(now.getTime() + h * 3600_000).toISOString()

// ---- Agents -------------------------------------------------------------

export const AGENTS: Agent[] = [
  { id: 1, name: 'Ana Martins', email: 'ana.martins@suporte.com', avatar: av(1), teamId: 'n1', role: 'Suporte N1', online: true },
  { id: 2, name: 'Bruno Lima', email: 'bruno.lima@suporte.com', avatar: av(2), teamId: 'n1', role: 'Suporte N1', online: true },
  { id: 3, name: 'Carla Souza', email: 'carla.souza@suporte.com', avatar: av(3), teamId: 'n2', role: 'Suporte N2', online: false },
  { id: 4, name: 'Diego Rocha', email: 'diego.rocha@suporte.com', avatar: av(4), teamId: 'n2', role: 'Especialista', online: true },
  { id: 5, name: 'Elena Dias', email: 'elena.dias@suporte.com', avatar: av(5), teamId: 'billing', role: 'Financeiro', online: false },
  { id: 6, name: 'Felipe Nunes', email: 'felipe.nunes@suporte.com', avatar: av(6), teamId: 'success', role: 'Customer Success', online: true },
]

export function getAgent(id: number | null): Agent | undefined {
  if (id == null) return undefined
  return AGENTS.find((a) => a.id === id)
}

// ---- Requesters (customers) --------------------------------------------

export const REQUESTERS: Requester[] = [
  { id: 1, name: 'Mariana Alves', email: 'mariana@acme.com', company: 'Acme Inc.', avatar: av(11) },
  { id: 2, name: 'Rafael Teixeira', email: 'rafael@globex.com', company: 'Globex', avatar: av(12) },
  { id: 3, name: 'Juliana Costa', email: 'juliana@initech.io', company: 'Initech', avatar: av(13) },
  { id: 4, name: 'Felipe Moreira', email: 'felipe@umbrella.co', company: 'Umbrella', avatar: av(14) },
  { id: 5, name: 'Beatriz Lima', email: 'beatriz@hooli.com', company: 'Hooli', avatar: av(15) },
  { id: 6, name: 'Gustavo Pereira', email: 'gustavo@piedpiper.com', company: 'Pied Piper', avatar: av(16) },
  { id: 7, name: 'Camila Rodrigues', email: 'camila@stark.com', company: 'Stark Industries', avatar: av(17) },
  { id: 8, name: 'Lucas Fernandes', email: 'lucas@wayne.com', company: 'Wayne Enterprises', avatar: av(18) },
  { id: 9, name: 'Patrícia Gomes', email: 'patricia@soylent.com', company: 'Soylent Corp', avatar: av(19) },
  { id: 10, name: 'André Carvalho', email: 'andre@vehement.fund', company: 'Vehement Capital', avatar: av(20) },
  { id: 11, name: 'Renata Dias', email: 'renata@acme.com', company: 'Acme Inc.', avatar: av(21) },
  { id: 12, name: 'Thiago Barbosa', email: 'thiago@initech.io', company: 'Initech', avatar: av(22) },
]

export function getRequester(id: number): Requester {
  return REQUESTERS.find((r) => r.id === id) ?? REQUESTERS[0]
}

// ---- Tickets ------------------------------------------------------------

let msgSeq = 0
const m = (
  authorType: TicketMessage['authorType'],
  authorName: string,
  body: string,
  at: string,
  kind: TicketMessage['kind'] = 'reply',
  authorAvatar?: string
): TicketMessage => ({ id: ++msgSeq, authorType, authorName, body, at, kind, authorAvatar })

export const TICKETS: Ticket[] = [
  {
    id: 1,
    ref: '#10234',
    subject: 'Não consigo fazer login na minha conta',
    description: 'Recebo "credenciais inválidas" mesmo usando a senha correta. Já tentei redefinir duas vezes.',
    status: 'open',
    priority: 'high',
    channel: 'email',
    categoryId: 'account',
    teamId: 'n1',
    agentId: 1,
    requesterId: 1,
    tags: ['login', 'urgente'],
    createdAt: hoursAgo(3),
    updatedAt: hoursAgo(1),
    firstResponseDue: hoursFromNow(1),
    resolutionDue: hoursFromNow(5),
    firstResponded: true,
    satisfaction: null,
    messages: [
      m('requester', 'Mariana Alves', 'Recebo "credenciais inválidas" mesmo usando a senha correta. Já tentei redefinir duas vezes.', hoursAgo(3), 'reply', av(11)),
      m('agent', 'Ana Martins', 'Olá Mariana! Sinto muito pelo transtorno. Pode confirmar qual e-mail está usando para entrar? Vou verificar sua conta agora.', hoursAgo(1), 'reply', av(1)),
      m('agent', 'Ana Martins', 'Conta parece estar bloqueada após várias tentativas. Liberando agora.', hoursAgo(1), 'note', av(1)),
    ],
  },
  {
    id: 2,
    ref: '#10235',
    subject: 'Cobrança duplicada no cartão de crédito',
    description: 'Fui cobrado duas vezes pela assinatura deste mês. Preciso do estorno de uma das cobranças.',
    status: 'pending',
    priority: 'urgent',
    channel: 'portal',
    categoryId: 'billing',
    teamId: 'billing',
    agentId: 5,
    requesterId: 2,
    tags: ['cobrança', 'estorno'],
    createdAt: hoursAgo(6),
    updatedAt: hoursAgo(2),
    firstResponseDue: hoursAgo(5),
    resolutionDue: hoursFromNow(2),
    firstResponded: true,
    satisfaction: null,
    messages: [
      m('requester', 'Rafael Teixeira', 'Fui cobrado duas vezes pela assinatura deste mês. Preciso do estorno de uma das cobranças.', hoursAgo(6), 'reply', av(12)),
      m('agent', 'Elena Dias', 'Olá Rafael, confirmei a cobrança duplicada. O estorno foi solicitado e aparece em até 5 dias úteis.', hoursAgo(2), 'reply', av(5)),
    ],
  },
  {
    id: 3,
    ref: '#10236',
    subject: 'Como integro com a API de webhooks?',
    description: 'Preciso de um exemplo de payload para configurar webhooks no meu ambiente.',
    status: 'waiting',
    priority: 'medium',
    channel: 'chat',
    categoryId: 'integration',
    teamId: 'n2',
    agentId: 4,
    requesterId: 3,
    tags: ['api', 'webhook'],
    createdAt: hoursAgo(20),
    updatedAt: hoursAgo(10),
    firstResponseDue: hoursAgo(16),
    resolutionDue: hoursFromNow(4),
    firstResponded: true,
    satisfaction: null,
    messages: [
      m('requester', 'Juliana Costa', 'Preciso de um exemplo de payload para configurar webhooks no meu ambiente.', hoursAgo(20), 'reply', av(13)),
      m('agent', 'Diego Rocha', 'Oi Juliana! Enviei a documentação por e-mail. Pode confirmar se o endpoint já está respondendo 200?', hoursAgo(10), 'reply', av(4)),
    ],
  },
  {
    id: 4,
    ref: '#10237',
    subject: 'Erro 500 ao exportar relatório',
    description: 'Sempre que exporto o relatório mensal em PDF recebo erro 500.',
    status: 'open',
    priority: 'urgent',
    channel: 'email',
    categoryId: 'bug',
    teamId: 'n2',
    agentId: 3,
    requesterId: 4,
    tags: ['bug', 'export'],
    createdAt: hoursAgo(2),
    updatedAt: hoursAgo(2),
    firstResponseDue: hoursFromNow(-1),
    resolutionDue: hoursFromNow(2),
    firstResponded: false,
    satisfaction: null,
    messages: [
      m('requester', 'Felipe Moreira', 'Sempre que exporto o relatório mensal em PDF recebo erro 500.', hoursAgo(2), 'reply', av(14)),
    ],
  },
  {
    id: 5,
    ref: '#10238',
    subject: 'Solicitação de nova funcionalidade: modo escuro',
    description: 'Seria ótimo ter um modo escuro no painel administrativo.',
    status: 'pending',
    priority: 'low',
    channel: 'portal',
    categoryId: 'feature',
    teamId: 'success',
    agentId: 6,
    requesterId: 5,
    tags: ['feature'],
    createdAt: hoursAgo(48),
    updatedAt: hoursAgo(30),
    firstResponseDue: hoursAgo(40),
    resolutionDue: hoursFromNow(0),
    firstResponded: true,
    satisfaction: null,
    messages: [
      m('requester', 'Beatriz Lima', 'Seria ótimo ter um modo escuro no painel administrativo.', hoursAgo(48), 'reply', av(15)),
      m('agent', 'Felipe Nunes', 'Obrigado pela sugestão, Beatriz! Registrei no nosso backlog de produto.', hoursAgo(30), 'reply', av(6)),
    ],
  },
  {
    id: 6,
    ref: '#10239',
    subject: 'Não recebo e-mails de notificação',
    description: 'Parei de receber os e-mails de notificação de novos tickets.',
    status: 'resolved',
    priority: 'medium',
    channel: 'email',
    categoryId: 'technical',
    teamId: 'n1',
    agentId: 2,
    requesterId: 6,
    tags: ['email', 'notificação'],
    createdAt: hoursAgo(30),
    updatedAt: hoursAgo(4),
    firstResponseDue: hoursAgo(27),
    resolutionDue: hoursAgo(6),
    firstResponded: true,
    satisfaction: 5,
    messages: [
      m('requester', 'Gustavo Pereira', 'Parei de receber os e-mails de notificação de novos tickets.', hoursAgo(30), 'reply', av(16)),
      m('agent', 'Bruno Lima', 'Oi Gustavo! Seus e-mails estavam caindo no spam. Adicione suporte@empresa.com aos contatos.', hoursAgo(8), 'reply', av(2)),
      m('requester', 'Gustavo Pereira', 'Funcionou! Muito obrigado.', hoursAgo(4), 'reply', av(16)),
    ],
  },
  {
    id: 7,
    ref: '#10240',
    subject: 'Upgrade de plano não aplicado',
    description: 'Fiz upgrade para o plano Pro mas continuo com os limites do plano gratuito.',
    status: 'open',
    priority: 'high',
    channel: 'chat',
    categoryId: 'billing',
    teamId: 'billing',
    agentId: 5,
    requesterId: 7,
    tags: ['plano', 'upgrade'],
    createdAt: hoursAgo(5),
    updatedAt: hoursAgo(3),
    firstResponseDue: hoursFromNow(-2),
    resolutionDue: hoursFromNow(3),
    firstResponded: true,
    satisfaction: null,
    messages: [
      m('requester', 'Camila Rodrigues', 'Fiz upgrade para o plano Pro mas continuo com os limites do plano gratuito.', hoursAgo(5), 'reply', av(17)),
      m('agent', 'Elena Dias', 'Olá Camila, vou forçar a sincronização da sua assinatura. Aguarde alguns minutos.', hoursAgo(3), 'reply', av(5)),
    ],
  },
  {
    id: 8,
    ref: '#10241',
    subject: 'Dúvida sobre permissões de usuário',
    description: 'Como faço para dar acesso somente leitura a um novo membro da equipe?',
    status: 'closed',
    priority: 'low',
    channel: 'portal',
    categoryId: 'account',
    teamId: 'n1',
    agentId: 1,
    requesterId: 8,
    tags: ['permissões'],
    createdAt: hoursAgo(72),
    updatedAt: hoursAgo(60),
    firstResponseDue: hoursAgo(68),
    resolutionDue: hoursAgo(40),
    firstResponded: true,
    satisfaction: 4,
    messages: [
      m('requester', 'Lucas Fernandes', 'Como faço para dar acesso somente leitura a um novo membro da equipe?', hoursAgo(72), 'reply', av(18)),
      m('agent', 'Ana Martins', 'Oi Lucas! Em Configurações > Equipe você pode definir o papel "Visualizador". Veja o artigo da KB.', hoursAgo(60), 'reply', av(1)),
    ],
  },
  {
    id: 9,
    ref: '#10242',
    subject: 'Aplicativo móvel travando ao abrir',
    description: 'O app no Android fecha sozinho assim que abro a tela de tickets.',
    status: 'pending',
    priority: 'high',
    channel: 'email',
    categoryId: 'bug',
    teamId: 'n2',
    agentId: 4,
    requesterId: 9,
    tags: ['mobile', 'crash'],
    createdAt: hoursAgo(14),
    updatedAt: hoursAgo(9),
    firstResponseDue: hoursAgo(12),
    resolutionDue: hoursFromNow(6),
    firstResponded: true,
    satisfaction: null,
    messages: [
      m('requester', 'Patrícia Gomes', 'O app no Android fecha sozinho assim que abro a tela de tickets.', hoursAgo(14), 'reply', av(19)),
      m('agent', 'Diego Rocha', 'Oi Patrícia, qual versão do app e do Android você usa? Estamos investigando um crash na 4.2.0.', hoursAgo(9), 'reply', av(4)),
    ],
  },
  {
    id: 10,
    ref: '#10243',
    subject: 'Preciso de fatura para o financeiro',
    description: 'Podem emitir a nota fiscal das últimas 3 mensalidades?',
    status: 'resolved',
    priority: 'low',
    channel: 'portal',
    categoryId: 'billing',
    teamId: 'billing',
    agentId: 5,
    requesterId: 10,
    tags: ['fatura', 'nf'],
    createdAt: hoursAgo(26),
    updatedAt: hoursAgo(20),
    firstResponseDue: hoursAgo(20),
    resolutionDue: hoursFromNow(20),
    firstResponded: true,
    satisfaction: 5,
    messages: [
      m('requester', 'André Carvalho', 'Podem emitir a nota fiscal das últimas 3 mensalidades?', hoursAgo(26), 'reply', av(20)),
      m('agent', 'Elena Dias', 'Claro, André! As 3 notas foram enviadas para o seu e-mail financeiro.', hoursAgo(20), 'reply', av(5)),
    ],
  },
  {
    id: 11,
    ref: '#10244',
    subject: 'Onboarding: por onde começar?',
    description: 'Acabei de criar a conta e não sei como configurar minha primeira fila.',
    status: 'open',
    priority: 'medium',
    channel: 'chat',
    categoryId: 'getting-started',
    teamId: 'success',
    agentId: 6,
    requesterId: 11,
    tags: ['onboarding'],
    createdAt: hoursAgo(4),
    updatedAt: hoursAgo(4),
    firstResponseDue: hoursFromNow(0.5),
    resolutionDue: hoursFromNow(20),
    firstResponded: false,
    satisfaction: null,
    messages: [
      m('requester', 'Renata Dias', 'Acabei de criar a conta e não sei como configurar minha primeira fila.', hoursAgo(4), 'reply', av(21)),
    ],
  },
  {
    id: 12,
    ref: '#10245',
    subject: 'Suspeita de acesso não autorizado',
    description: 'Vi um login de um país que não reconheço no histórico da conta.',
    status: 'open',
    priority: 'urgent',
    channel: 'email',
    categoryId: 'security',
    teamId: 'n2',
    agentId: 3,
    requesterId: 12,
    tags: ['segurança', 'urgente'],
    createdAt: hoursAgo(1),
    updatedAt: hoursAgo(0.5),
    firstResponseDue: hoursFromNow(0),
    resolutionDue: hoursFromNow(3),
    firstResponded: true,
    satisfaction: null,
    messages: [
      m('requester', 'Thiago Barbosa', 'Vi um login de um país que não reconheço no histórico da conta.', hoursAgo(1), 'reply', av(22)),
      m('agent', 'Carla Souza', 'Thiago, encerrei todas as sessões ativas e ativei 2FA obrigatório. Troque sua senha agora.', hoursAgo(0.5), 'reply', av(3)),
      m('agent', 'Carla Souza', 'Escalando para o time de segurança para auditoria de logs.', hoursAgo(0.5), 'note', av(3)),
    ],
  },
  // Lighter-weight tickets to fill out the queue / metrics.
  ticket(13, '#10246', 'Limite de anexos muito baixo', 'technical', 'n1', 2, 1, 'pending', 'medium', 'portal', 22, ['anexos']),
  ticket(14, '#10247', 'Como cancelar minha assinatura?', 'billing', 'billing', 5, 2, 'closed', 'low', 'email', 90, ['cancelamento'], 4),
  ticket(15, '#10248', 'Filtro de tickets não salva preferências', 'bug', 'n2', 4, 3, 'open', 'medium', 'chat', 7, ['bug', 'filtro']),
  ticket(16, '#10249', 'Pedido de integração com Slack', 'integration', 'n2', 4, 5, 'pending', 'low', 'portal', 40, ['slack', 'feature']),
  ticket(17, '#10250', 'E-mail de redefinição não chega', 'account', 'n1', 1, 6, 'resolved', 'high', 'email', 18, ['senha'], 5),
  ticket(18, '#10251', 'Painel lento durante a manhã', 'technical', 'n2', 3, 7, 'waiting', 'medium', 'chat', 28, ['performance']),
  ticket(19, '#10252', 'Cobrança em moeda errada', 'billing', 'billing', 5, 8, 'open', 'high', 'portal', 9, ['cobrança', 'moeda']),
  ticket(20, '#10253', 'Quero exportar meus dados (LGPD)', 'security', 'n2', 3, 9, 'pending', 'medium', 'email', 33, ['lgpd', 'dados']),
  ticket(21, '#10254', 'Tutorial de primeiros passos', 'getting-started', 'success', 6, 10, 'closed', 'low', 'chat', 120, ['onboarding'], 5),
  ticket(22, '#10255', 'Botão de salvar não responde', 'bug', 'n1', 2, 11, 'open', 'medium', 'portal', 5, ['bug', 'ui']),
  ticket(23, '#10256', 'Adicionar campos personalizados', 'feature', 'success', 6, 12, 'pending', 'low', 'portal', 55, ['feature', 'custom']),
  ticket(24, '#10257', 'Dúvida sobre relatórios de SLA', 'technical', 'n2', 4, 1, 'resolved', 'medium', 'email', 16, ['sla', 'relatório'], 4),
]

/** Compact builder for the lighter tickets: response already sent, single message. */
function ticket(
  id: number,
  ref: string,
  subject: string,
  categoryId: string,
  teamId: string,
  agentId: number,
  requesterId: number,
  status: Ticket['status'],
  priority: Ticket['priority'],
  channel: Ticket['channel'],
  createdHoursAgo: number,
  tags: string[],
  satisfaction: number | null = null
): Ticket {
  const req = REQUESTERS.find((r) => r.id === requesterId)!
  const resolved = status === 'resolved' || status === 'closed'
  return {
    id,
    ref,
    subject,
    description: subject + '.',
    status,
    priority,
    channel,
    categoryId,
    teamId,
    agentId,
    requesterId,
    tags,
    createdAt: hoursAgo(createdHoursAgo),
    updatedAt: hoursAgo(Math.max(1, Math.round(createdHoursAgo / 2))),
    firstResponseDue: hoursAgo(createdHoursAgo - 2),
    resolutionDue: resolved ? hoursAgo(Math.round(createdHoursAgo / 3)) : hoursFromNow(6),
    firstResponded: true,
    satisfaction: resolved ? satisfaction : null,
    messages: [m('requester', req.name, subject + '.', hoursAgo(createdHoursAgo), 'reply', req.avatar)],
  }
}

// ---- Knowledge base -----------------------------------------------------

const p = (...parts: string[]) => parts.join('\n\n')

export const ARTICLES: Article[] = [
  {
    id: 1,
    slug: 'como-redefinir-sua-senha',
    title: 'Como redefinir sua senha',
    excerpt: 'Passo a passo para recuperar o acesso à sua conta em poucos minutos.',
    body: p(
      'Se você esqueceu sua senha, é possível redefini-la com segurança a qualquer momento.',
      '1. Acesse a tela de login e clique em "Esqueci a senha".',
      '2. Informe o e-mail cadastrado e clique em enviar.',
      '3. Você receberá um link de redefinição válido por 30 minutos.',
      'Caso o e-mail não chegue, verifique a pasta de spam e adicione nosso remetente aos contatos.'
    ),
    categoryId: 'account',
    author: 'Ana Martins',
    updatedAt: hoursAgo(48),
    views: 4820,
    helpful: 312,
    notHelpful: 14,
    published: true,
  },
  {
    id: 2,
    slug: 'entendendo-sua-fatura',
    title: 'Entendendo sua fatura',
    excerpt: 'Saiba como ler cada item da sua fatura mensal e tirar dúvidas de cobrança.',
    body: p(
      'Sua fatura é gerada no mesmo dia de cada mês com base no seu plano ativo.',
      'Cada linha mostra o período, o plano e eventuais ajustes proporcionais (pro-rata).',
      'Impostos aplicáveis aparecem separadamente no rodapé do documento.',
      'Para emissão de nota fiscal, abra um chamado na categoria Financeiro.'
    ),
    categoryId: 'billing',
    author: 'Elena Dias',
    updatedAt: hoursAgo(120),
    views: 3110,
    helpful: 198,
    notHelpful: 22,
    published: true,
  },
  {
    id: 3,
    slug: 'configurando-webhooks',
    title: 'Configurando webhooks',
    excerpt: 'Receba eventos em tempo real integrando webhooks ao seu sistema.',
    body: p(
      'Webhooks permitem que seu sistema seja notificado quando um evento ocorre.',
      'Em Configurações > Integrações, cadastre a URL do seu endpoint HTTPS.',
      'Cada requisição inclui um cabeçalho de assinatura para validação.',
      'Responda com status 200 em até 5 segundos para confirmar o recebimento.'
    ),
    categoryId: 'integration',
    author: 'Diego Rocha',
    updatedAt: hoursAgo(72),
    views: 2540,
    helpful: 176,
    notHelpful: 9,
    published: true,
  },
  {
    id: 4,
    slug: 'primeiros-passos',
    title: 'Primeiros passos na plataforma',
    excerpt: 'Um guia rápido para configurar sua conta e começar a atender.',
    body: p(
      'Bem-vindo! Vamos configurar o essencial em poucos minutos.',
      '1. Crie suas filas de atendimento (ex.: Suporte N1, Financeiro).',
      '2. Convide os agentes da sua equipe e defina os papéis.',
      '3. Personalize as categorias e as respostas prontas (macros).',
      'Pronto: você já pode receber e responder seus primeiros tickets.'
    ),
    categoryId: 'getting-started',
    author: 'Felipe Nunes',
    updatedAt: hoursAgo(24),
    views: 6730,
    helpful: 540,
    notHelpful: 18,
    published: true,
  },
  {
    id: 5,
    slug: 'gerenciando-permissoes-de-equipe',
    title: 'Gerenciando permissões de equipe',
    excerpt: 'Defina quem pode ver, responder e administrar tickets.',
    body: p(
      'Os papéis controlam o que cada membro pode fazer.',
      'Administrador: acesso total, incluindo configurações e faturamento.',
      'Agente: pode atender e responder tickets atribuídos à sua fila.',
      'Visualizador: acesso somente leitura aos tickets e relatórios.'
    ),
    categoryId: 'account',
    author: 'Ana Martins',
    updatedAt: hoursAgo(96),
    views: 1980,
    helpful: 142,
    notHelpful: 7,
    published: true,
  },
  {
    id: 6,
    slug: 'como-funciona-o-sla',
    title: 'Como funciona o SLA',
    excerpt: 'Entenda os prazos de primeira resposta e de resolução.',
    body: p(
      'O SLA define os prazos máximos para atender e resolver um ticket.',
      'Cada prioridade tem metas diferentes: tickets urgentes têm 1h para a primeira resposta.',
      'O sistema marca automaticamente os tickets "no prazo" ou "estourados".',
      'Acompanhe o cumprimento do SLA no painel e nos relatórios.'
    ),
    categoryId: 'technical',
    author: 'Carla Souza',
    updatedAt: hoursAgo(60),
    views: 2210,
    helpful: 167,
    notHelpful: 11,
    published: true,
  },
  {
    id: 7,
    slug: 'ativando-a-autenticacao-em-dois-fatores',
    title: 'Ativando a autenticação em dois fatores',
    excerpt: 'Aumente a segurança da sua conta com 2FA.',
    body: p(
      'A autenticação em dois fatores (2FA) adiciona uma camada extra de proteção.',
      'Em Configurações > Segurança, ative o 2FA e escaneie o QR Code com seu app autenticador.',
      'Guarde os códigos de backup em local seguro.',
      'Recomendamos exigir 2FA para todos os administradores.'
    ),
    categoryId: 'security',
    author: 'Carla Souza',
    updatedAt: hoursAgo(80),
    views: 1640,
    helpful: 121,
    notHelpful: 5,
    published: true,
  },
  {
    id: 8,
    slug: 'exportando-relatorios',
    title: 'Exportando relatórios',
    excerpt: 'Gere relatórios em PDF e CSV para análise externa.',
    body: p(
      'Você pode exportar relatórios de volume, SLA e satisfação.',
      'Selecione o período desejado e escolha o formato PDF ou CSV.',
      'Relatórios agendados podem ser enviados por e-mail automaticamente.',
      'Exportações grandes são processadas em segundo plano e enviadas por e-mail.'
    ),
    categoryId: 'technical',
    author: 'Diego Rocha',
    updatedAt: hoursAgo(40),
    views: 1290,
    helpful: 88,
    notHelpful: 6,
    published: true,
  },
  {
    id: 9,
    slug: 'usando-respostas-prontas-macros',
    title: 'Usando respostas prontas (macros)',
    excerpt: 'Acelere o atendimento com macros reutilizáveis.',
    body: p(
      'Macros são respostas pré-definidas que você insere com um clique.',
      'Crie macros para saudações, pedidos de informação e encerramentos.',
      'No campo de resposta, abra o menu de macros e selecione a desejada.',
      'O texto é inserido e pode ser editado antes de enviar.'
    ),
    categoryId: 'getting-started',
    author: 'Felipe Nunes',
    updatedAt: hoursAgo(36),
    views: 1740,
    helpful: 130,
    notHelpful: 4,
    published: true,
  },
  {
    id: 10,
    slug: 'integrando-com-slack',
    title: 'Integrando com o Slack',
    excerpt: 'Receba notificações de novos tickets diretamente no Slack.',
    body: p(
      'A integração com Slack envia alertas de novos tickets para o canal escolhido.',
      'Em Integrações, conecte sua workspace do Slack e autorize o acesso.',
      'Escolha o canal e os eventos que deseja receber.',
      'Você pode responder tickets diretamente pela mensagem do Slack.'
    ),
    categoryId: 'integration',
    author: 'Diego Rocha',
    updatedAt: hoursAgo(18),
    views: 980,
    helpful: 64,
    notHelpful: 8,
    published: false,
  },
]

// ---- Dashboard / report series -----------------------------------------

export const DAYS = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'] as const
export const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun'] as const

/** Ticket volume by period (created vs resolved). */
export const VOLUME_SERIES = {
  week: {
    categories: [...DAYS],
    created: [34, 41, 38, 52, 47, 18, 9],
    resolved: [30, 38, 35, 48, 50, 20, 11],
  },
  month: {
    categories: [...MONTHS],
    created: [620, 710, 680, 820, 910, 870],
    resolved: [600, 690, 700, 800, 880, 900],
  },
}

/** Response/resolution time trend (hours), monthly. */
export const TIME_SERIES = {
  categories: [...MONTHS],
  response: [2.1, 1.9, 1.7, 1.5, 1.4, 1.2],
  resolution: [9.2, 8.7, 8.1, 7.4, 6.9, 6.2],
}
