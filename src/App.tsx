import { FormEvent, ReactNode, useEffect, useMemo, useState } from 'react';
import { BrowserRouter, NavLink, Navigate, Route, Routes, useNavigate, useParams, useSearchParams } from 'react-router-dom';

declare global {
  interface Window {
    mudClientInit?: () => void;
  }
}

type RefTab = 'help' | 'shelp' | 'lore';

type HostedWorld = {
  id: string;
  name: string;
  wsPath: string;
  port: number;
  era: string;
  lineage: string;
  repoUrl: string;
  hubPath?: string;
  history: string;
};

const HOSTED_WORLDS: HostedWorld[] = [
  {
    id: 'acktng',
    name: 'ACK!TNG',
    wsPath: '/ws/acktng',
    port: 8890,
    era: 'Modern Archive Final',
    lineage: 'ACK!MUD 4.3.1 -> TNG',
    repoUrl: 'https://github.com/ackmudhistoricalarchive/acktng',
    hubPath: '/acktng',
    history:
      'ACK! The Next Generation is the culmination of the ACKmud Historical Archive line. Built atop ACK!MUD 4.3.1 foundations and actively developed through its final archived release, TNG expands the classic remort and adept progression with overhauled combat balance, reincarnation paths, custom lore, PostgreSQL-backed reference tooling, AI-assisted NPC dialogue, and live map/character panels for the browser client.',
  },
  {
    id: 'ack431',
    name: 'ACK! 4.3.1',
    wsPath: '/ws/ack431',
    port: 8891,
    era: '1998 Stock Release',
    lineage: 'Merc 2.2 -> Ack 2.2 -> ACK! 4.3.1',
    repoUrl: 'https://github.com/ackmudhistoricalarchive/ackmud431',
    history:
      'The definitive public release of classic ACK!MUD by Stephen Zepp (Zenithar) and the Shades of Evil team, building on Stephen Dooley\'s 1994 Ack 2.2 Merc derivative. ACK! 4.3.1 cemented the systems that defined the codebase: five-class mortal multi-classing, remort classes, adept endgame progression, vampires and werewolves, online OLC building, and Inter-MUD Communication (IMC).',
  },
  {
    id: 'ack42',
    name: 'ACK! 4.2',
    wsPath: '/ws/ack42',
    port: 8892,
    era: '1997 Stock Release',
    lineage: 'Merc 2.2 -> Ack 2.2 -> ACK! 4.2',
    repoUrl: 'https://github.com/ackmudhistoricalarchive/ackmud42',
    history:
      'An earlier 4.x milestone capturing ACK!MUD before the major 4.3 architecture changes and expansion pass. ACK! 4.2 served as the springboard for several late-1990s custom worlds—including Adesa—and preserves the leaner area layout, builder conventions, and combat pacing of mid-era ACK! development.',
  },
  {
    id: 'ack41',
    name: 'ACK! 4.1',
    wsPath: '/ws/ack41',
    port: 8893,
    era: '1996 Stock Release',
    lineage: 'Merc 2.2 -> Ack 2.2 -> ACK! 4.1',
    repoUrl: 'https://github.com/ackmudhistoricalarchive/ackmud41',
    history:
      'The earliest surviving public 4.x release in the archive. Still compiling to its historical merc binary, ACK! 4.1 preserves the transitional era where Stephen Dooley\'s Ack 2.2 diverged decisively from stock Merc 2.2—introducing early multi-classing, custom color codes, and the original in-game building toolkit.',
  },
  {
    id: 'assault',
    name: 'Assault 3.0',
    wsPath: '/ws/assault',
    port: 8894,
    era: '2000s Sci-Fi Derivative',
    lineage: 'ACK!MUD 4.3 -> Assault: High Tech War',
    repoUrl: 'https://github.com/ackmudhistoricalarchive/Assault3.0',
    history:
      'Originally created by Amnon Kruvi (evolving from PA_MUD / PA2) and later operated by Grave and Demortes, Assault: High Tech War completely repurposed the ACK!MUD 4.3 engine into a futuristic real-time strategy and player-killing game. Instead of fantasy dungeons, players construct fortified bases on a grid map, manage alliances, hack enemy installations, and wage modern/sci-fi warfare.',
  },
  {
    id: 'ackfuss',
    name: 'ACK!FUSS',
    wsPath: '/ws/ackfuss',
    port: 8895,
    era: '2008-2013 Modernization',
    lineage: 'ACK!MUD 4.3.1 -> AckFUSS 4.4.1',
    repoUrl: 'https://github.com/ackmudhistoricalarchive/ACKFUSS',
    history:
      'ACK! Fully Updated Server Software (AckFUSS) was maintained by Matthew Goff (Kline) to bring ACK!MUD 4.3.1 up to modern GCC/C++ and POSIX standards. Version 4.4.1 resolves hundreds of legacy memory leaks and compiler bugs, reorganizes player/help/social trees, adds MSSP status reporting, and introduces Lua 5.1 scripting support.',
  },
  {
    id: 'adesa',
    name: 'Adesa',
    wsPath: '/ws/adesa',
    port: 8896,
    era: '1999-2005 Derivative',
    lineage: 'ACK!MUD 4.2 -> Adesa',
    repoUrl: 'https://github.com/dbarr/adesa',
    history:
      'A heavily customized ACK!MUD 4.2 world whose original run peaked at over 100 concurrent players before development ended in 2005. Preserved on GitHub by dbarr and modernized for 64-bit Linux, the archived instance restores 55 fully connected areas—combining Adesa\'s custom core with backported ACK! 4.2/4.3.1 zones and the 13-zone Realm Road level 1-90 progression campaign recovered from the sheoncehadme/adesa fork.',
  },
  {
    id: 'dawnofwar',
    name: 'Dawn of War',
    wsPath: '/ws/dawnofwar',
    port: 8897,
    era: '2002 Derivative',
    lineage: 'ACK!MUD 4.3 -> Dawn of War',
    repoUrl: 'https://github.com/Cidan/dawnofwar',
    history:
      'An independent 2002 ACK!MUD 4.3 offshoot archived and modernized by Cidan. Dawn of War features menu-driven character creation, an expanded 90-clan diplomacy system, XML quest parsing backed by libxml2 and libevent, and a set of original builder zones including Ghaleon, Larth, Procity, Plalar, and Enchant-EQ alongside classic ACK! areas.',
  },
];

type ReferenceItem = {
  id: string;
  label: string;
  description?: string;
};

type ReferenceTopic = ReferenceItem & {
  content: string;
};

function useDocumentTitle(title: string) {
  useEffect(() => {
    document.title = title;
  }, [title]);
}

function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="aha-shell">
      <header className="site-brand">
        <img src="/img/ackmud_logo_transparent.png" alt="ACKMUD logo" />
        <p>ACKmud Historical Archive - Preservation and interpretation of an enduring text-world tradition.</p>
      </header>

      <nav className="site-nav">
        <NavLink to="/" end>Home</NavLink>
        <NavLink to="/worlds">Worlds</NavLink>
        <NavLink to="/acktng">ACK!TNG</NavLink>
        <NavLink to="/acktng/who">Who</NavLink>
        <NavLink to="/acktng/mud">MUD Client</NavLink>
        <NavLink to="/acktng/map">Map</NavLink>
        <NavLink to="/acktng/reference">Reference</NavLink>
        <a href="https://discord.gg/T24UQV8h" target="_blank" rel="noreferrer">Discord</a>
        <a href="https://github.com/ackmudhistoricalarchive" target="_blank" rel="noreferrer">GitHub</a>
      </nav>

      <main>{children}</main>
    </div>
  );
}

function HomePage() {
  useDocumentTitle('ACKmud Historical Archive');

  return (
    <>
      <h1>ACKmud Historical Archive</h1>
      <p>
        The ACKmud Historical Archive is a long-horizon preservation and interpretation effort for one of the enduring
        text-world traditions: the ACK code lineage and the living worlds that grew from it. This project is not just a file dump;
        it is a curated record of worldbuilding decisions, game-system evolution, social history, and technical craft spanning
        years of iterative development.
      </p>

      <div className="grid">
        <section className="card">
          <h2>Mission</h2>
          <p>
            Preserve game assets, system logic, and reference text in a format that remains readable and useful to future builders,
            maintainers, and players. The archive balances authenticity with accessibility: original content is retained while
            navigational surfaces make discovery practical.
          </p>
        </section>
        <section className="card">
          <h2>Scope</h2>
          <p>
            The collection spans areas, NPC definitions, help libraries, spell references, logs, and supporting data files that
            describe both gameplay and operational culture. Together these materials document how classes, encounters, and
            progression loops changed over time.
          </p>
        </section>
        <section className="card">
          <h2>Research Value</h2>
          <p>
            Beyond gameplay nostalgia, the archive is useful for software archaeology. It captures architecture decisions in
            long-lived C MUD codebases, balancing performance constraints, maintainability, and community-driven feature growth.
          </p>
        </section>
      </div>

      <h2>Historical Context</h2>
      <p>
        ACK-based MUDs embody a period where online worlds were built collaboratively and operated continuously, often by small teams
        with deep domain knowledge. Every command, help topic, and area file becomes part of a running chronicle: player behavior
        informs balance updates; builder style informs narrative texture; operational incidents inform infrastructure hardening.
      </p>

      <h2>ACK!TNG - Final Release</h2>
      <p>
        ACK!TNG (The Next Generation) has reached its final release and is now fully archived here. The servers remain
        accessible for play via the <NavLink to="/acktng/mud">MUD Client</NavLink> - ACK!TNG and the historical worlds are
        available.
      </p>

      <h2>What This Archive Provides</h2>
      <ul>
        <li><strong>Hosted Worlds:</strong> Browse the <NavLink to="/worlds">Worlds</NavLink> directory for the history, lineage, and direct connection details of all {HOSTED_WORLDS.length} live ACK!MUD servers.</li>
        <li><strong>Play:</strong> Connect to ACK!TNG and all historical servers directly from your browser via the <NavLink to="/acktng/mud">MUD Client</NavLink>.</li>
        <li><strong>Reference:</strong> Searchable indexes into game documentation, spell/skill references, and lore entries.</li>
        <li><strong>World Map:</strong> A visual overview of the game world and its geography.</li>
        <li><strong>Community / Source:</strong> Quick links to the Discord server and the canonical GitHub area-file tree.</li>
      </ul>

      <p className="muted footer-copy">
        This archive is intended to remain useful decades from now: to support restoration, scholarly study, emulator efforts,
        and renewed play.
      </p>
    </>
  );
}

function WorldsPage() {
  useDocumentTitle('Hosted Worlds - ACKmud Historical Archive');

  return (
    <>
      <h1>Hosted ACK!MUD Worlds</h1>
      <p>
        All <strong>{HOSTED_WORLDS.length}</strong> servers below run live as part of the ACKmud Historical Archive,
        spanning the full lineage from DikuMUD and Merc 2.2 through Stephen Dooley&apos;s 1994 <em>Ack 2.2</em>,
        Stephen Zepp&apos;s (<em>Zenithar</em>) classic <em>ACK!MUD 4.x</em> releases, and the standalone worlds and
        modernizations built on top of them.
      </p>
      <p className="muted">
        Connect directly with any desktop MUD client (Mudlet, TinTin++, MUSHclient) using host{' '}
        <code>ackmud.com</code> and the port listed on each card, or launch straight into the browser{' '}
        <NavLink to="/acktng/mud">MUD Client</NavLink>.
      </p>

      <div className="worlds-grid">
        {HOSTED_WORLDS.map((world) => (
          <article className="card world-card" key={world.id}>
            <div className="world-card-header">
              <h2>{world.name}</h2>
              <span className="world-badge">{world.era}</span>
            </div>
            <div className="world-meta">
              <span className="muted">{world.lineage}</span>
              <code className="world-connect">ackmud.com:{world.port}</code>
            </div>
            <p className="world-history">{world.history}</p>
            <div className="world-actions">
              <NavLink className="world-btn world-btn-primary" to={`/acktng/mud?world=${world.id}`}>
                Play in Browser
              </NavLink>
              {world.hubPath && (
                <NavLink className="world-btn" to={world.hubPath}>
                  Archive Hub
                </NavLink>
              )}
              <a className="world-btn" href={world.repoUrl} target="_blank" rel="noreferrer">
                Source
              </a>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}

function AcktngPage() {
  useDocumentTitle('ACK!TNG - ACKmud Historical Archive');

  return (
    <>
      <h1>ACK!TNG - The Next Generation</h1>
      <p>
        <strong>ACK!TNG</strong> is the final release of the TNG line - the latest chapter in a decades-long ACK! tradition.
        It is now fully archived here as part of the ACKmud Historical Archive. The servers remain live for play,
        and all reference documentation, lore, and world content is preserved below.
      </p>

      <div className="grid">
        <section className="card">
          <h2>Play</h2>
          <p>
            Connect to ACK!TNG and the historical worlds directly from your browser using the
            <NavLink to="/acktng/mud"> MUD Client</NavLink> - no downloads required.
          </p>
        </section>
        <section className="card">
          <h2>Who&apos;s Online</h2>
          <p>
            See who&apos;s currently connected on the <NavLink to="/acktng/who">Who</NavLink> page -
            a live snapshot of active players.
          </p>
        </section>
        <section className="card">
          <h2>Reference</h2>
          <p>
            Browse searchable indexes of <NavLink to="/acktng/reference/help">help topics</NavLink>,
            <NavLink to="/acktng/reference/shelp"> spell and skill references</NavLink>, and
            <NavLink to="/acktng/reference/lore"> lore entries</NavLink> from the game world.
          </p>
        </section>
        <section className="card">
          <h2>World Map</h2>
          <p>
            Explore the <NavLink to="/acktng/map">world map</NavLink> for a geographic overview of the game world
            and its regions.
          </p>
        </section>
        <section className="card">
          <h2>Source</h2>
          <p>
            The ACK!TNG codebase and area files are preserved on
            <a href="https://github.com/ackmudhistoricalarchive" target="_blank" rel="noreferrer"> GitHub</a>.
          </p>
        </section>
      </div>

      <p className="muted">
        ACK!TNG ran as a live service for years, continuously shaped by its builders and players.
        This archive treats it not only as software but as a cultural artifact - preserved in full
        for study, restoration, and renewed play.
      </p>
    </>
  );
}

function WhoPage() {
  useDocumentTitle("Who's Online - ACKmud Historical Archive");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [whoHtml, setWhoHtml] = useState('');
  const playerCount = useMemo(() => (whoHtml.match(/<li>/g) ?? []).length, [whoHtml]);
  const hasPlayers = !error && playerCount > 0;

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const response = await fetch('/api/who');
        if (!response.ok) {
          throw new Error('who failed');
        }
        const body = await response.text();
        if (active) {
          setWhoHtml(body);
        }
      } catch {
        if (active) {
          setError(true);
          setWhoHtml('<h2>Players Online</h2><ul></ul>');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <h1>Who&apos;s Online</h1>
      <p className="muted">Live snapshot from in-game WHO output.</p>

      {loading ? (
        <p className="muted">Loading...</p>
      ) : (
        <>
          <p>Players online: {error ? 0 : playerCount}</p>
          {hasPlayers ? (
            <div dangerouslySetInnerHTML={{ __html: whoHtml }} />
          ) : (
            <p className="muted">No players online right now.</p>
          )}
        </>
      )}
    </>
  );
}

function tabLabel(tab: RefTab) {
  return tab === 'shelp' ? 'Spell Help' : tab === 'lore' ? 'Lore' : 'Help';
}

function ReferencePage() {
  const params = useParams();
  const navigate = useNavigate();
  const activeTab = (params.tab?.toLowerCase() === 'shelp' || params.tab?.toLowerCase() === 'lore'
    ? params.tab.toLowerCase()
    : 'help') as RefTab;
  const topic = params.topic;

  useDocumentTitle('Reference - ACKmud Historical Archive');

  const [queryInput, setQueryInput] = useState('');
  const [query, setQuery] = useState('');
  const [topics, setTopics] = useState<ReferenceItem[]>([]);
  const [indexLoading, setIndexLoading] = useState(true);
  const [topicContent, setTopicContent] = useState<ReferenceTopic | null>(null);
  const [topicLoading, setTopicLoading] = useState(false);

  useEffect(() => {
    setQuery('');
    setQueryInput('');
  }, [activeTab]);

  useEffect(() => {
    let active = true;

    if (topic) {
      setTopicLoading(true);
      setTopicContent(null);
      void (async () => {
        try {
          const response = await fetch(`/api/reference/${activeTab}/${encodeURIComponent(topic)}`);
          if (response.ok && active) {
            setTopicContent(await response.json() as ReferenceTopic);
          }
        } finally {
          if (active) {
            setTopicLoading(false);
          }
        }
      })();

      return () => {
        active = false;
      };
    }

    setIndexLoading(true);
    void (async () => {
      try {
        const suffix = query ? `?q=${encodeURIComponent(query)}` : '';
        const response = await fetch(`/api/reference/${activeTab}${suffix}`);
        const body = await response.json() as ReferenceItem[];
        if (active) {
          setTopics(body);
        }
      } catch {
        if (active) {
          setTopics([]);
        }
      } finally {
        if (active) {
          setIndexLoading(false);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, [activeTab, topic, query]);

  function onSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigate(`/acktng/reference/${activeTab}`);
    setQuery(queryInput.trim());
  }

  return (
    <>
      <nav className="sub-nav">
        <NavLink to="/acktng/reference/help" className={({ isActive }) => isActive ? 'active' : ''}>Help</NavLink>
        <NavLink to="/acktng/reference/shelp" className={({ isActive }) => isActive ? 'active' : ''}>Spell Help</NavLink>
        <NavLink to="/acktng/reference/lore" className={({ isActive }) => isActive ? 'active' : ''}>Lore</NavLink>
      </nav>

      {topic ? (
        topicLoading ? (
          <p className="muted">Loading...</p>
        ) : topicContent !== null ? (
          <>
            <h1>{tabLabel(activeTab)}: {topicContent.label}</h1>
            <p><NavLink to={`/acktng/reference/${activeTab}`}>Back to {tabLabel(activeTab)} index</NavLink></p>
            <pre>{topicContent.content}</pre>
          </>
        ) : (
          <p className="muted">Topic not found.</p>
        )
      ) : (
        <>
          <section className="help-forms">
            <form onSubmit={onSearch}>
              <label htmlFor="topic-query">{tabLabel(activeTab)}:</label>
              <input
                id="topic-query"
                value={queryInput}
                onChange={event => setQueryInput(event.target.value)}
                placeholder="topic"
              />
              <button type="submit">Search</button>
            </form>
          </section>

          <h1>{tabLabel(activeTab)} Topics</h1>

          {indexLoading ? (
            <p className="muted">Loading...</p>
          ) : topics.length === 0 ? (
            <p>{query ? `No topics match "${query}".` : 'No topics available.'}</p>
          ) : (
            <>
              {query ? <p>Filtered by <strong>{query}</strong>.</p> : null}
              <ul>
                {topics.map(item => (
                  <li key={item.id}>
                    <NavLink to={`/acktng/reference/${activeTab}/${item.id}`}>{item.label}</NavLink>
                    {item.description ? <p className="muted">{item.description}</p> : null}
                  </li>
                ))}
              </ul>
            </>
          )}
        </>
      )}
    </>
  );
}

function WorldMapPage() {
  useDocumentTitle('World Map - ACKmud Historical Archive');
  const [hover, setHover] = useState(false);

  return (
    <>
      <h1>World Map</h1>
      <p className="muted">A stylized rendering of the known world.</p>

      <div className="map-frame">
        <a href="/img/acktng.png" target="_blank" title="Open full-size map" rel="noreferrer">
          <img
            src="/img/acktng.png"
            alt="Stylized World Map"
            className={hover ? 'map-image hover' : 'map-image'}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
          />
        </a>
      </div>
      <p className="muted map-note">Click the map to open the full-resolution image.</p>
    </>
  );
}

function MudClientPage() {
  useDocumentTitle('MUD Client - ACKmud Historical Archive');
  const [searchParams] = useSearchParams();
  const initialWorld = useMemo(() => {
    const requested = searchParams.get('world');
    return HOSTED_WORLDS.some((world) => world.id === requested) ? (requested as string) : 'acktng';
  }, [searchParams]);

  useEffect(() => {
    const select = document.getElementById('world-select') as HTMLSelectElement | null;
    if (select && select.value !== initialWorld) {
      select.value = initialWorld;
    }
  }, [initialWorld]);

  useEffect(() => {
    let mounted = true;
    const existing = document.querySelector<HTMLScriptElement>('script[data-mud-client="true"]');

    async function init() {
      const select = document.getElementById('world-select') as HTMLSelectElement | null;
      if (select) {
        select.value = initialWorld;
      }

      if (existing) {
        window.mudClientInit?.();
        return;
      }

      const script = document.createElement('script');
      script.src = '/js/mud-client.js';
      script.dataset.mudClient = 'true';
      script.async = true;
      script.onload = () => {
        if (mounted) {
          const sel = document.getElementById('world-select') as HTMLSelectElement | null;
          if (sel) {
            sel.value = initialWorld;
          }
          window.mudClientInit?.();
        }
      };
      document.body.appendChild(script);
    }

    void init();
    return () => {
      mounted = false;
    };
  }, [initialWorld]);

  return (
    <>
      <h1>MUD Client</h1>
      <p className="muted">
        Browser-based client for ACK!TNG and all hosted historical worlds. See{' '}
        <NavLink to="/worlds">Worlds</NavLink> for each server&apos;s history and direct telnet port.
      </p>

      <div id="mud-client-container">
        <div className="mud-controls">
          <label htmlFor="world-select">World</label>
          <select id="world-select" defaultValue={initialWorld}>
            {HOSTED_WORLDS.map((world) => (
              <option key={world.id} value={world.id} data-ws={world.wsPath}>
                {world.name} (:{world.port})
              </option>
            ))}
          </select>
          <button id="connect-btn" type="button">Connect</button>
          <button id="disconnect-btn" type="button">Disconnect</button>
          <span id="mud-status" className="mud-status" />
          <button id="toggle-map-btn" type="button" style={{ display: 'none' }}>Map</button>
          <button id="toggle-room-btn" type="button" style={{ display: 'none' }}>Room</button>
          <button id="toggle-equip-btn" type="button" style={{ display: 'none' }}>Equip</button>
          <button id="toggle-inv-btn" type="button" style={{ display: 'none' }}>Inv</button>
          <button id="toggle-char-btn" type="button" style={{ display: 'none' }}>Char</button>
          <button id="fullscreen-btn" type="button" className="fullscreen-btn">Full Screen</button>
        </div>

        <div id="io-panel">
          <pre id="mud-output" className="mud-output" />
          <div className="mud-input-bar">
            <input id="mud-command" placeholder="Type a command and press Enter" autoComplete="off" spellCheck={false} />
            <button id="send-btn" type="button">Send</button>
          </div>
        </div>

        <div className="float-window" id="map-window">
          <div className="float-header" id="map-win-header">
            <span className="float-title">Map</span>
            <button className="float-close" id="map-close-btn" type="button">x</button>
          </div>
          <canvas id="map-canvas" />
          <div id="map-placeholder">Connect to a TNG world to view the map.</div>
        </div>

        <div className="float-window" id="room-window">
          <div className="float-header" id="room-win-header">
            <span className="float-title">Room</span>
            <button className="float-close" id="room-close-btn" type="button">x</button>
          </div>
          <div id="room-content" className="room-content" />
        </div>

        <div className="float-window" id="equip-window">
          <div className="float-header" id="equip-win-header">
            <span className="float-title">Equipment</span>
            <button className="float-close" id="equip-close-btn" type="button">x</button>
          </div>
          <div id="equip-content" className="equip-content" />
        </div>

        <div className="float-window" id="inv-window">
          <div className="float-header" id="inv-win-header">
            <span className="float-title">Inventory</span>
            <button className="float-close" id="inv-close-btn" type="button">x</button>
          </div>
          <div id="inv-content" className="inv-content" />
        </div>

        <div className="float-window" id="char-window">
          <div className="float-header" id="char-win-header">
            <span className="float-title">Character</span>
            <button className="float-close" id="char-close-btn" type="button">x</button>
          </div>
          <div id="char-content" className="char-content" />
        </div>

        <div id="appraise-popup" className="appraise-popup" style={{ display: 'none' }} />

        <div id="music-controls" className="mud-controls music-controls" style={{ display: 'none' }}>
          <span className="music-label">Music:</span>
          <button id="music-play-btn" type="button">Play</button>
          <button id="music-stop-btn" type="button">Stop</button>
          <label className="music-inline">
            Vol
            <input id="music-volume" type="range" min="0" max="1" step="0.05" defaultValue="0.5" />
          </label>
          <label className="music-inline checkbox">
            <input id="music-loop" type="checkbox" defaultChecked />
            Loop
          </label>
        </div>

        <audio id="mud-audio" />
        <audio id="mud-audio-next" />
      </div>
    </>
  );
}

function NotFoundPage() {
  return <Navigate to="/" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/worlds" element={<WorldsPage />} />
          <Route path="/acktng" element={<AcktngPage />} />
          <Route path="/acktng/who" element={<WhoPage />} />
          <Route path="/acktng/reference" element={<ReferencePage />} />
          <Route path="/acktng/reference/:tab" element={<ReferencePage />} />
          <Route path="/acktng/reference/:tab/:topic" element={<ReferencePage />} />
          <Route path="/acktng/map" element={<WorldMapPage />} />
          <Route path="/acktng/mud" element={<MudClientPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
