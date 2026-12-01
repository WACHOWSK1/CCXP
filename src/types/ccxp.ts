export type EventDayId = '2026-12-03' | '2026-12-04' | '2026-12-05';

export type MainTab = 'hoje' | 'agenda' | 'valley' | 'explorar' | 'roteiro';

export type ExploreSubTab = 'ativacoes' | 'lojas' | 'convidados' | 'guia';

export type ItinerarySubTab = 'plano' | 'modelos' | 'notas';

export interface FonteInfo {
  titulo: string;
  url: string;
  consultado_em: string;
}

export interface PersonRef {
  nome: string;
  perfil_url?: string | null;
}

export interface ArtworkImage {
  url: string;
  fonte_url: string | null;
  legenda: string | null;
  fonte_tipo?: string;
}

export interface RawSession {
  id: string;
  origem: string;
  data: EventDayId;
  inicio: string | null;
  fim: string | null;
  local: string;
  categoria: string;
  mesa_sessao: string | null;
  titulo: string;
  titulo_na_grade: string | null;
  descricao?: string | null;
  substitui_id?: string | null;
  status: string;
  convidados: PersonRef[];
  convidados_em_texto: string | null;
  apresentadores: PersonRef[];
  apresentadores_em_texto: string | null;
  mestre_rpg: string | null;
  temas: string[];
  nota: string | null;
  fontes: string[];
  fonte_url: string | null;
  pessoa_ids: string[];
  ativacao_id?: string | null;
}

export type SessionGroup = 'palcos' | 'estandes' | 'fotos' | 'rpg' | 'valley_autografos';

export interface SessionItem extends RawSession {
  isComplementary: boolean;
  group: SessionGroup;
  startMinutes: number | null;
  endMinutes: number | null;
  participantsList: string[];
  hostsList: string[];
  searchBlob: string;
}

export interface RawArtist {
  id: string;
  nome: string;
  nome_no_perfil: string | null;
  mesa: string;
  fileira: string;
  tipo_na_lista: 'expositor_do_valley' | 'convidado';
  datas_confirmadas: string[];
  status: 'datas_confirmadas' | 'datas_pendentes' | 'fora_do_recorte';
  descricao?: string | null;
  nota: string | null;
  generos: string[];
  perfil_url: string | null;
  mesa_url: string | null;
  pagina_lista_numerica: number | null;
  pagina_lista_alfabetica: number | null;
  fontes: string[];
  imagem_trabalho?: ArtworkImage | null;
  status_imagem_trabalho?: string;
}

export interface ArtistItem extends RawArtist {
  isGuest: boolean;
  isGincana: boolean;
  slotStart: number;
  slotEnd: number;
  guestId: string | null;
  searchBlob: string;
}

export type AccessCategory = 'reserva' | 'senhas' | 'chegada' | 'validacao' | 'outro';

export interface RawActivation {
  id: string;
  marca_id: string | null;
  marca: string;
  titulo: string;
  resumo: string;
  descricao?: string | null;
  datas_confirmadas: string[];
  status: string;
  local: string | null;
  local_relacionado?: string | null;
  acesso: string | null;
  reserva_url?: string | null;
  horarios: string[];
  tipos: string[];
  fontes: string[];
  fonte_url: string | null;
  agendamento_cadastrado?: string[] | null;
  publicacao_ficha?: string | null;
}

export interface ActivationItem extends RawActivation {
  accessCategory: AccessCategory;
  searchBlob: string;
}

export interface RawOrganization {
  id: string;
  nome: string;
  categoria: string;
  vinculo: string;
  no_diretorio_ccxp: boolean;
  venda_no_evento: 'documentada' | 'nao_verificada';
  local: string | null;
  descricao: string | null;
  site_marca: string | null;
  datas_confirmadas: string[];
  fontes: string[];
  fonte_url: string | null;
  ativacao_ids: string[];
}

export interface OrganizationItem extends RawOrganization {
  hasSales: boolean;
  searchBlob: string;
}

export interface RawGuest {
  id: string;
  nome: string;
  datas_confirmadas: string[];
  locais: string[];
  categorias: string[];
  perfis: string[];
  artista_valley_id: string | null;
  fontes: string[];
  origem: string;
  descricao?: string | null;
  nota: string | null;
  imagem_trabalho?: ArtworkImage | null;
  status_imagem_trabalho?: string;
}

export interface GuestItem extends RawGuest {
  valleyTable: string | null;
  sessionIds: string[];
  photoPricing: PhotoPricingItem | null;
  searchBlob: string;
}

export interface PhotoPricingItem {
  sessao: string;
  datas_confirmadas: string[];
  valores_divulgados: Record<string, string>;
  descricao?: string | null;
  fontes: string[];
  reserva_url: string;
}

export interface UndatedAttraction {
  id: string;
  titulo: string;
  local: string;
  status: string;
  datas_confirmadas: string[];
  fontes: string[];
  nota: string;
}

export interface CcxpDatabase {
  metadados: {
    edicao: string;
    versao: string;
    idioma: string;
    datas_do_recorte: EventDayId[];
    fuso: string;
    local: string;
    abertura_publico_geral: Record<EventDayId, { inicio: string; fim: string }>;
    ultima_atualizacao_grade_informada_pela_ccxp: string;
    contagens: Record<string, number>;
  };
  fontes: Record<string, FonteInfo>;
  agenda_oficial: RawSession[];
  agenda_complementar: RawSession[];
  artistas_valley: RawArtist[];
  ativacoes: RawActivation[];
  organizacoes: RawOrganization[];
  convidados: RawGuest[];
  fotos_autografos_valores: PhotoPricingItem[];
  atracoes_sem_dia: UndatedAttraction[];
  criterios: Record<string, string>;
}
