import { ArrowRight, Calendar, Download, LayoutGrid } from '@obosbbl/grunnmuren-icons-react';
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardLink,
  Content,
  Description,
  Form,
  Heading,
  Hero,
  Link,
  Media,
  TextField,
  UNSAFE_Carousel as Carousel,
  UNSAFE_CarouselButton as CarouselButton,
  UNSAFE_CarouselControls as CarouselControls,
  UNSAFE_CarouselItem as CarouselItem,
  UNSAFE_CarouselItems as CarouselItems,
  UNSAFE_CarouselItemsContainer as CarouselItemsContainer,
  VideoLoop,
} from '@obosbbl/grunnmuren-react';
import { cx } from 'cva';
import { type CSSProperties, type ReactNode, useRef } from 'react';

import { VollebekkMap } from './map';
import { CountUp, RevealLines, useMotion } from './motion';
import { Facade, Placeholder, Scene } from './placeholders';

const MEDIA = '/temabygger';

const delay = (ms: number) => ({ '--d': `${ms}ms` }) as CSSProperties;

const Fact = ({ label, children }: { label: string; children: ReactNode }) => (
  <div className="fakta" data-rv>
    <dt className="description text-neutral-text-subtle">
      <span className="reveal-line">
        <span className="reveal-inner">{label}</span>
      </span>
    </dt>
    <dd className="m-0 font-medium">
      <span className="reveal-line">
        <span className="reveal-inner">{children}</span>
      </span>
    </dd>
  </div>
);

const ROOMS = [
  {
    src: 'vollebekk-stue.webp',
    alt: 'Lys stue med rundt spisebord, lenestol og høye vinduer med utsikt over byen',
    text: 'Høye vinduer og balkongdør slipper lyset langt inn i rommet, og utsikten over byen får du med på kjøpet.',
    speed: '0.18',
    className: '',
  },
  {
    src: 'vollebekk-kjokken.webp',
    alt: 'Kjøkken med grepsfrie skap i sandfarge, sort vask og sort armatur',
    text: 'Rene linjer i varme sandtoner og en matt, sort armatur. Et kjøkken som er like fint å lage mat i som å se på.',
    speed: '-0.12',
    className: 'justify-self-end md:mt-34 md:justify-self-auto',
  },
  {
    src: 'vollebekk-bad.webp',
    alt: 'Flislagt bad med dusjvegger i glass og badekåpe på knagg',
    text: 'Flislagt fra gulv til tak, med dusjvegger i glass. En liten hverdagsluksus du får glede av hver morgen.',
    speed: '0.08',
    className: 'md:mt-13',
  },
];

const STORIES = [
  {
    scene: 'tak',
    title: 'Lev livet på herlige Vollebekk',
    text: 'På Vollebekk skal vi ikke bare bygge 1000 unike hjem. Vi skal skape et godt bomiljø i flotte omgivelser, hvor både store og små skal trives.',
    cta: 'Les om livet på Vollebekk',
    side: 'left',
  },
  {
    scene: 'park',
    title: 'I hjertet av Vollebekk',
    text: 'Fra visjon til virkelighet på Vollebekk: Vollebekk Torg har blitt et naturlig og populært midtpunkt i nabolaget.',
    cta: 'Les mer om den populære møteplassen',
    side: 'right',
  },
] as const;

const SHOWINGS = ['Onsdag 25. november kl. 16:00–17:30', 'Onsdag 2. desember kl. 16:00–17:30'];

/**
 * The Vollebekk page from Figma, with Grunnmuren's own components and nothing but tokens for
 * colour, radius and spacing, so the whole page follows the theme you build.
 */
export const ExamplePage = () => {
  const ref = useRef<HTMLDivElement>(null);
  useMotion(ref);

  return (
    <div ref={ref} className="eks">
      <div
        aria-hidden="true"
        className="progress pointer-events-none fixed inset-x-0 top-0 z-50 h-0.75"
      >
        <i className="bg-primary-base-default block h-full origin-left scale-x-0" />
      </div>
      <main className="container grid gap-y-24 pb-24 sm:gap-y-36">
        <div className="hero-wrap pt-10">
          <Hero variant="full-bleed">
            <Content>
              <Heading level={1}>
                <RevealLines immediate>Vollebekk</RevealLines>
              </Heading>
              <Description>
                <RevealLines immediate delay="180ms">
                  Torgkvartalet, midt mellom Risløkka og Lunden hageby
                </RevealLines>
              </Description>
            </Content>
            <Badge color="mint" className="pop">
              Salgsstart
            </Badge>
            <Carousel>
              <CarouselItemsContainer>
                <CarouselItems>
                  <CarouselItem>
                    <Media>
                      <VideoLoop
                        src={`${MEDIA}/vollebekk-hero.mp4`}
                        format="mp4"
                        poster={`${MEDIA}/vollebekk-hero-poster.webp`}
                        alt="Film fra Vollebekk: torget med benker og pergola, fasader i tegl og tre, og balkonger i kveldssol."
                      />
                    </Media>
                  </CarouselItem>
                  {[1, 3].map((seed) => (
                    <CarouselItem key={seed}>
                      <Media>
                        <Placeholder label="Bilde · 16:9">
                          <Facade seed={seed} />
                        </Placeholder>
                      </Media>
                    </CarouselItem>
                  ))}
                </CarouselItems>
              </CarouselItemsContainer>
              <CarouselControls>
                <Button variant="primary" color="contrast" className="me-auto">
                  Meld interesse
                </Button>
                <CarouselButton slot="prev" />
                <CarouselButton slot="next" />
              </CarouselControls>
            </Carousel>
          </Hero>
          <div className="flex justify-end pt-4">
            <Button variant="tertiary">
              Åpne bildegalleri <LayoutGrid />
            </Button>
          </div>
        </div>

        <section
          aria-labelledby="om"
          className="grid gap-12 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)] lg:gap-16"
        >
          <div className="fakta-boks bg-neutral-background-tinted rounded-2xl p-8" data-rv>
            <RevealLines as="p" className="description font-medium">
              Om boligene
            </RevealLines>
            <RevealLines as="h2" id="om" className="heading-s mb-6" delay="80ms">
              Nøkkelinformasjon
            </RevealLines>
            <dl className="grid grid-cols-2 gap-x-6 gap-y-5">
              <Fact label="Adresse">Brobekkveien 58H, 0598 Oslo</Fact>
              <Fact label="Størrelse">73–94,5 m²</Fact>
              <Fact label="Innflytting">Innflyttingsklart</Fact>
              <Fact label="Ordinærpris">
                <CountUp to={8121967} prefix="Fra " suffix=" kr" />
              </Fact>
              <Fact label="Ledige boliger">
                <CountUp to={6} />
              </Fact>
              <Fact label="Eieform">Borettslag</Fact>
            </dl>
            <Button variant="secondary" className="mt-8 w-full">
              <Download /> Last ned prospekt
            </Button>
          </div>
          <div className="grid content-start gap-6 lg:pt-10">
            <RevealLines as="p" className="lead">
              Bo stille og sentralt på Vollebekk, midt mellom Risløkka og Lunden hageby, og bare 14
              minutter fra Jernbanetorget med T-banen.
            </RevealLines>
            <RevealLines as="p" className="max-w-prose" delay="240ms">
              I Torgkvartalet i bydel Bjerke venter 161 nye leiligheter med to til fem rom. Her bor
              du rolig, med frodige grøntområder, hyggelige møteplasser og gang- og sykkelveier rett
              utenfor døra. Skal du videre, er buss og T-bane bare noen meter unna.
            </RevealLines>
          </div>
        </section>

        <section
          aria-label="Fra leilighetene"
          className="grid grid-cols-1 items-start gap-12 md:grid-cols-3 md:gap-16 md:px-6 lg:gap-28 lg:px-14"
        >
          {ROOMS.map(({ src, alt, text, speed, className }, index) => (
            <figure
              key={src}
              className={cx('tre m-0 w-[72%] md:w-auto', `tre-${index}`, className)}
            >
              <div data-speed={speed}>
                <div className="curtain aspect-2/3 overflow-hidden rounded-md" data-rv>
                  <span className="ph-wrap block h-full">
                    <img
                      src={`${MEDIA}/${src}`}
                      alt={alt}
                      loading="lazy"
                      className="block size-full object-cover"
                    />
                  </span>
                </div>
                <RevealLines as="figcaption" className="description mt-4" delay="300ms">
                  {text}
                </RevealLines>
              </div>
            </figure>
          ))}
        </section>

        <section
          aria-labelledby="visning"
          className="grid gap-10 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:gap-16"
        >
          <div className="grid content-start gap-4">
            <RevealLines as="h2" id="visning" className="heading-xs">
              Visning for Vollebekk Torgkvartal
            </RevealLines>
            <ul className="grid gap-2">
              {SHOWINGS.map((showing, index) => (
                <li key={showing} className="slide" data-rv style={delay(index * 120)}>
                  <Badge color="sky" size="medium" className="w-full">
                    <Calendar /> {showing}
                  </Badge>
                </li>
              ))}
            </ul>
            <div className="mt-2">
              <RevealLines as="p" className="font-medium" delay="200ms">
                Visningssenter
              </RevealLines>
              <RevealLines as="p" delay="260ms">
                Vollebekkveien 4G, 0598 Oslo
              </RevealLines>
              <Link href="#">Se kart i Google</Link>
            </div>
            <div className="fade" data-rv>
              <Button variant="secondary">Gå til visningspåmelding</Button>
            </div>
          </div>
          <div className="kart-wrap" data-rv>
            <VollebekkMap />
          </div>
        </section>

        <section aria-label="Om nabolaget" className="grid gap-16">
          {STORIES.map(({ scene, title, text, cta, side }) => {
            const media = (
              <Media>
                <span className="wipe block h-full overflow-hidden">
                  <Placeholder label="Bilde · 3:2">
                    <Scene kind={scene} />
                  </Placeholder>
                </span>
              </Media>
            );
            return (
              <Card key={title} layout="horizontal" className={cx('historie', side)} data-rv>
                {side === 'left' && media}
                <Content>
                  <Heading level={2} className="heading-s">
                    <RevealLines delay="300ms">{title}</RevealLines>
                  </Heading>
                  <RevealLines as="p" delay="420ms">
                    {text}
                  </RevealLines>
                  <CardLink className="group/cta">
                    <Button href="#" variant="tertiary">
                      {cta}
                      <ArrowRight className="transition-transform group-hover/cta:motion-safe:translate-x-1" />
                    </Button>
                  </CardLink>
                </Content>
                {side === 'right' && media}
              </Card>
            );
          })}
        </section>

        <section
          aria-labelledby="mi"
          className="interesse bg-neutral-background-tinted rounded-2xl"
          data-rv
        >
          <div className="interesse-inner grid gap-10 p-6 md:grid-cols-[minmax(0,1fr)_1px_minmax(0,1fr)] md:gap-12 md:p-12">
            <Form className="grid content-start gap-4" onSubmit={(event) => event.preventDefault()}>
              <RevealLines as="h2" id="mi" className="heading-s" delay="500ms">
                Meld interesse
              </RevealLines>
              <TextField label="Navn" autoComplete="name" />
              <TextField label="E-post" type="email" autoComplete="email" />
              <TextField
                label="Telefon"
                isRequired={false}
                type="tel"
                autoComplete="tel"
                leftAddon={<span className="text-neutral-text-subtle">+47</span>}
                className="max-w-56"
              />
              <div>
                <Button type="submit" variant="primary">
                  Meld interesse
                </Button>
              </div>
            </Form>
            <span aria-hidden="true" className="bg-neutral-border-subtle hidden md:block" />
            <div className="grid content-start gap-4">
              <RevealLines as="h3" className="heading-xs" delay="560ms">
                Kontakt oss om du har spørsmål
              </RevealLines>
              {['Eiendomsmegler 1', 'Eiendomsmegler 2'].map((name, index) => (
                <Card
                  key={name}
                  layout="horizontal"
                  className="kontakt bg-transparent"
                  data-rv
                  style={delay(200 + index * 140)}
                >
                  <Avatar />
                  <Content>
                    <div className="flex flex-col-reverse gap-1">
                      <Heading level={4} className="font-medium">
                        {name}
                      </Heading>
                      <Description>Plassholder</Description>
                    </div>
                  </Content>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};
