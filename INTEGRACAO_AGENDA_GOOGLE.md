# Integracao da agenda do Google sem backend

Este documento explica como atualizar automaticamente a secao de proximos shows do site usando uma agenda do Google, sem criar um servidor ou banco de dados.

## Objetivo

A agenda do Google sera a unica fonte dos dados exibidos na secao `#ao-vivo`:

- titulo ou nome do show;
- data de inicio;
- horario de inicio;
- horario de termino;
- local;
- descricao;
- cronometro;
- estado do show: contagem, em andamento ou encerrado.

A agenda nao sera usada somente como visualizacao dentro do iframe. Ela tambem sera consultada pela pagina para preencher os elementos HTML existentes.

## Por que o iframe nao fornece os dados

O iframe do Google Agenda pode ser usado para mostrar o calendario, mas o navegador nao consegue ler o conteudo ou os eventos de outro documento por questoes de seguranca.

O iframe e de outra origem e fica protegido por regras de navegador. Portanto:

- o iframe nao pode informar qual e o proximo show ao JavaScript do site;
- o JavaScript nao pode buscar eventos dentro do iframe;
- consultas a eventos devem ser feitas por uma API ou por um arquivo `.ics`.

Essas duas tecnologias podem funcionar juntas: o iframe mostra a agenda completa e a API atualiza o banner de show.

## Opcao recomendada: Google Calendar API

Para uma agenda publica, a integracao sem backend pode usar diretamente a Google Calendar API no navegador.

O fluxo sera:

1. Configurar o calendario como publico.
2. Criar uma chave de API no Google Cloud.
3. Restringir essa chave ao dominio do site e a Google Calendar API.
4. O `script.js` faz uma consulta a API do Google.
5. A API retorna uma lista de eventos futuros.
6. O script seleciona o evento valido mais proximo.
7. O script atualiza os elementos da pagina e inicia o cronometro.

### Estrutura dos eventos

Cada show deve seguir um padrao na agenda. Os campos usados serao:

| Campo da agenda | Uso no site |
| --- | --- |
| `summary` | Nome ou titulo do show |
| `start.dateTime` | Data e horario de inicio |
| `end.dateTime` | Data e horario de termino |
| `location` | Local do show |
| `description` | Texto exibido na area de descricao |

Os eventos podem usar horario com fuso horario, como `-03:00`, ou uma agenda configurada no horario de Brasilia.

Se o show durar a madrugada, o horario de termino precisa ser registrado no evento como data posterior. Exemplo:

- inicio: `2026-12-31T21:00:00-03:00`;
- termino: `2027-01-01T02:00:00-03:00`.

Isso permite calcular corretamente as tres fases:

1. antes do inicio: contagem para o show;
2. entre inicio e termino: `O SHOW ESTÁ ROLANDO`;
3. apos o termino: `ENCERRADO`.

### Consulta a API

Exemplo de URL usada pelo navegador:

```text
https://www.googleapis.com/calendar/v3/calendars/ID_DO_CALENDARIO/events
  ?timeMin=2026-12-30T00:00:00-03:00
  &timeMax=2027-12-31T23:59:59-03:00
  &singleEvents=true
  &orderBy=startTime
  &maxResults=10
  &key=CHAVE_PUBLICA
```

O JavaScript deve:

- calcular `timeMin` com a data atual;
- usar `encodeURIComponent` no ID do calendario;
- adicionar `singleEvents=true`;
- pedir o calendario ordenado por `startTime`;
- confirmar que o evento ainda nao terminou;
- ignorar eventos cancelados;
- usar o primeiro evento futuro encontrado.

Exemplo simplificado:

```javascript
const calendarId = "agenda@group.calendar.google.com";
const apiKey = "CHAVE_RESTRITA";

const timeMin = new Date().toISOString();
const endpoint =
  `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(calendarId)}/events` +
  `?timeMin=${encodeURIComponent(timeMin)}` +
  "&singleEvents=true&orderBy=startTime&maxResults=10" +
  `&key=${encodeURIComponent(apiKey)}`;

const response = await fetch(endpoint);
if (!response.ok) {
  throw new Error(`Google Calendar: ${response.status}`);
}

const data = await response.json();
const event = data.items.find((item) => item.status !== "cancelled");
```

O formato da resposta pode conter:

- `start.dateTime` e `end.dateTime` para eventos com horario;
- `start.date` e `end.date` para eventos de dia inteiro.

A implementacao deve tratar os dois formatos.

## Configuracao no Google Calendar

No calendario usado pela banda:

1. Abrir as configuracoes do calendario.
2. Encontrar `Acessar permicoes` ou uma opcao equivalente.
3. Tornar o calendario visivel publicamente.
4. Preferencialmente permitir apenas a visualizacao dos eventos, nao a edicao.
5. Publicar ou copiar o ID do calendario.

Eventos privados nao devem ser usados para alimentar o site. O calendario publico nao pode conter dados pessoais.

## Configuracao no Google Cloud

No Google Cloud Console:

1. Criar ou selecionar um projeto.
2. Ativar `Google Calendar API`.
3. Criar uma credencial do tipo `Chave de API`.
4. Restringir a chave por HTTP referrer ao dominio publicado, por exemplo:

```text
https://bandacombat.com.br/*
https://www.bandacombat.com.br/*
```

5. Restringir a chave a `Google Calendar API`.

Adicionar temporariamente `localhost` pode ajudar durante o desenvolvimento:

```text
http://localhost/*
http://127.0.0.1/*
```

Remover `localhost` antes da publicacao evita permitir o uso da chave em ambientes locais.

### Limite da chave no frontend

Uma chave de API sempre fica visivel no JavaScript do navegador. Ela nao deve ser usada como mecanismo de autenticacao ou como forma de proteger dados.

Os controles adequados sao:

- calendario publico;
- restricoes de dominio;
- restricoes da API;
- limitacao de quota no Google Cloud;
- nenhum dado confidencial nos eventos;
- nenhum tipo de criacao ou alteracao de eventos no site.

Criacao, alteracao ou exclusao de eventos exigiria autenticacao OAuth e nao e adequada para esta integracao sem backend.

## Atualizacao automatica da pagina

A atualizacao nao depende do reload do iframe. O JavaScript pode:

- consultar a agenda ao carregar a pagina;
- consultar novamente a cada 5 ou 10 minutos;
- executar o cronometro a cada segundo;
- atualizar o estado sem recarregar a pagina.

Um exemplo de ciclo e:

```javascript
async function syncAgenda() {
  const show = await fetchNextShow();
  updateShowSection(show);
}

syncAgenda();
setInterval(syncAgenda, 5 * 60 * 1000);
setInterval(updateCountdown, 1000);
```

O primeiro intervalo busca o calendario. O segundo altera apenas o cronometro em tempo real.

## Elementos HTML a serem atualizados

A integracao pode usar os elementos ja existentes:

| Dado | Identificador |
| --- | --- |
| Descricao | `#gig-description` |
| Rotulo do cronometro | `#countdown-label` |
| Rodape do cronometro | `#countdown-foot` |
| Dias | `#days` |
| Horas | `#hours` |
| Minutos | `#minutes` |
| Segundos | `#seconds` |

O titulo principal, a data, o local e a descricao tambem precisam receber identificadores HTML estaveis, por exemplo:

- `#gig-title`;
- `#gig-date`;
- `#gig-location`;
- `#gig-description`;
- `#gig-date-note`.

O conteudo da descricao pode vir da agenda, mas deve ser controlado no HTML. A pagina nao deve inserir `description` diretamente com `innerHTML`, pois isso permitiria HTML externo. O texto pode ser exibido com `textContent`.

## Iframe do Google Agenda

O iframe pode continuar exibindo a agenda, mas no formato embed:

```html
<iframe
  src="https://calendar.google.com/calendar/embed?src=ID_ENCODED&ctz=America/Sao_Paulo"
  title="Agenda da Banda Combat"
  style="border: 0"
  width="100%"
  height="600"
  loading="lazy">
</iframe>
```

O ID do iframe deve ser codificado na URL. O mesmo ID pode ser usado na Google Calendar API.

O iframe nao precisa ser a fonte dos dados da secao destacada. Ele pode ser exibido em outra parte da pagina como agenda completa.

## Alternativa sem chave de API: arquivo `.ics`

Google Agenda tambem permite publicar um calendario e oferecer um link no formato iCalendar `.ics`.

Nesse formato:

1. O navegador faz uma requisicao ao arquivo `.ics`.
2. Uma biblioteca JavaScript interpreta os eventos.
3. A pagina seleciona o proximo evento.
4. O HTML e o cronometro sao atualizados.

Uma biblioteca possivel seria `ical.js`. Uma solucao assim nao usa chave de API nem Google Cloud, mas depende de:

- o arquivo `.ics` ser publicado como publico;
- o servidor de Google permitir requisicao direta pelo navegador;
- suporte a CORS na requisicao;
- uma biblioteca ou parser para interpretar iCalendar;
- atualizacao periodica do arquivo.

Arquivos `.ics` podem ser menos previsiveis para leitura direta no navegador. Nessa alternativa, um recurso externo pode bloquear o conteudo quando a requisicao nao oferece CORS.

Por isso, a Google Calendar API e a opcao mais simples e confiavel para um dominio proprio.

## Consideracoes de fuso horario

O fuso horario do site deve ser explicitado.

No JavaScript, a conversao pode usar a timezone:

```javascript
new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo"
}).format(data)
```

O calculo com `Date.UTC` nao deve ser usado com horarios locais sem ajustar o fuso. Para data e horario da agenda com `-03:00`, o objeto `Date` do navegador deve interpretar o offset corretamente.

## Estados de exibicao

Antes do inicio:

- rotulo: `CONTAGEM PARA O SHOW`;
- rodape: data de inicio e local;
- descricao: texto introdutorio do show.

Durante o evento:

- rotulo: `O SHOW ESTÁ ROLANDO`;
- cronometro: contando regressivamente ate o horario de termino;
- rodape: horario de termino.

Depois do termino:

- rotulo: `ENCERRADO`;
- contador: `00` em todas as unidades;
- descricao: informando que o show terminou.

Assim que o evento atual termina, a consulta periodica pode selecionar automaticamente o proximo show futuro.

## Tratamento de falhas

Quando a API nao estiver disponivel:

- manter o ultimo show valido em memoria;
- usar um conteudo padrao temporario;
- atualizar o estado ao recuperar a conexao;
- nao mostrar um evento expirado como futuro;
- registrar o erro no console para diagnostico;
- nao usar uma tela falsa de sucesso.

Uma cache local opcional pode usar `localStorage`:

```javascript
localStorage.setItem("nextShow", JSON.stringify(show));
```

Isso permite manter a ultima agenda conhecida enquanto o navegador estiver offline. A cache deve ter data de validade e sempre ser validada contra o horario atual.

## Resumo das tecnologias

| Tecnologia | Funcao |
| --- | --- |
| Google Agenda | Cadastro e manutencao dos shows |
| iframe do Google Agenda | Visualizacao da agenda completa |
| Google Calendar API | Leitura dos eventos pelo JavaScript |
| JavaScript | Busca, validacao e atualizacao da secao |
| Google Cloud API key | Autoriza acessos publicos somente da leitura |
| Restricao por dominio | Limita o uso da chave ao site |
| Arquivo `.ics` | Alternativa sem chave de API |
| iCalendar/`ical.js` | Leitura do formato `.ics`, caso essa opcao seja usada |

## Checklist antes da implementacao

- [ ] Criar ou identificar o calendario da banda.
- [ ] Tornar o calendario publico.
- [ ] Remover dados privados do calendario.
- [ ] Padronizar eventos com inicio, termino, local e descricao.
- [ ] Obter o ID publico do calendario.
- [ ] Criar a chave no Google Cloud.
- [ ] Restringir a chave ao dominio e a Google Calendar API.
- [ ] Adicionar o iframe de visualizacao.
- [ ] Criar consulta ao proximo evento.
- [ ] Tratar eventos de dia inteiro.
- [ ] Tratar timezone de America/Sao_Paulo.
- [ ] Atualizar o HTML sem `innerHTML`.
- [ ] Atualizar os estados antes, durante e depois do show.
- [ ] Implementar atualizacao periodica.
- [ ] Tratar erro de rede e cache.
- [ ] Testar troca para o proximo show.
- [ ] Testar rota para `ENCERRADO`.
- [ ] Remover a configuracao temporaria de localhost.
