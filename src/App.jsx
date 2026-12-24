import React, { useEffect, useRef, useState } from 'react';
import { Linking, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { DAYS, parseCSV, BUNDLED_DEALS } from './data';
import bubbleLogo from '../public/images/bubble-icon.svg?raw';

const logoSrc = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(bubbleLogo);

const Outside = React.lazy(() => import('./Outside'));

const homeTitle = document.title;
const LAST_UPDATED = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'America/New_York',
}).format(new Date(__BUILD_TIME__));
const SHOW_CONSTRUCTION_NOTICE = false;

const base = import.meta.env.BASE_URL;
const appPath = () => window.location.pathname.slice(base.length);
const pageUrl = (route) => base + route + '/';

function navigate(route) {
  const path = pageUrl(route);
  if (window.location.pathname !== path) window.history.pushState({}, '', path);
}

function locationFromPath(pathname) {
  const parts = pathname.split('/').filter(Boolean).map((part) => part.toLowerCase());
  if (parts[0] !== 'locations' || !parts[1]) return null;
  return { slug: parts[1] };
}

function Icon({ children }) {
  return <Text style={styles.icon}>{children}</Text>;
}

function ContactIcon({ type }) {
  if (type === 'instagram') {
    return (
      <View style={styles.contactIconBadge}>
        <View style={styles.instagramIcon}>
          <View style={styles.instagramLens} />
          <View style={styles.instagramDot} />
        </View>
      </View>
    );
  }
  return <View style={styles.contactIconBadge}><Text style={styles.emailIcon}>✉</Text></View>;
}

function MapPinIcon({ compact }) {
  return (
    <View style={[styles.mapPin, compact && styles.compactMapPin]}>
      <View style={[styles.mapPinDot, compact && styles.compactMapPinDot]} />
    </View>
  );
}

function GlobeIcon({ compact }) {
  return (
    <View style={[styles.globeIcon, compact && styles.compactGlobeIcon]}>
      <View style={[styles.globeMeridian, compact && styles.compactGlobeMeridian]} />
      <View style={styles.globeEquator} />
    </View>
  );
}

function getMapsUrl(item) {
  if (item.mapurl) return item.mapurl;
  const area = /Leesburg|Eustis|Mount Dora|Central Florida Zoo|Marion Market|Bountiful Farms|Orange Blossom Opry|Ski Beach/.test(item.location) ? 'Florida' : 'The Villages, FL';
  const query = [item.location, area].join(', ');
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

function FacebookLink({ url, name, compact, showLabel }) {
  if (!url) return null;
  return (
    <Pressable
      accessibilityRole="link"
      accessibilityLabel={`Open ${name} on Facebook`}
      style={showLabel ? styles.locationAction : [styles.dealSocialLink, compact && styles.compactDealAction]}
      onPress={() => Linking.openURL(url)}
    >
      <Text style={styles.facebookIcon}>f</Text>
      {showLabel && <Text style={styles.locationActionText}>FACEBOOK</Text>}
    </Pressable>
  );
}

function DealSection({ title, eyebrow, deals, accent, compact, onLocation, locations }) {
  return (
    <View style={[styles.card, accent === 'green' && styles.greenCard, accent === 'gold' && styles.goldCard, compact && styles.compactCard, compact && accent === 'green' && styles.compactGreenCard, compact && accent === 'gold' && styles.compactGoldCard]}>
      <View style={styles.cardHeading}>
        <View style={[styles.stamp, accent === 'green' && styles.greenStamp, accent === 'gold' && styles.goldStamp]}>
          <Text style={[styles.stampText, accent === 'gold' && styles.goldStampText]}>{eyebrow}</Text>
        </View>
        <Text accessibilityRole="header" aria-level="2" style={styles.cardTitle}>{title}</Text>
      </View>
      {deals.length ? deals.map((item, index) => {
        const internalLocation = locations.find((location) => location.name === item.location);
        return <View key={`${item.location}-${item.deal}-${index}`} style={[styles.deal, index > 0 && styles.dealBorder]}>
          <Text style={[styles.bullet, accent === 'green' && styles.greenText, accent === 'gold' && styles.goldText]}>◆</Text>
          <View style={styles.dealCopy}>
            <View style={styles.locationRow}>
              {internalLocation ? (
                <Pressable
                  accessibilityRole="link"
                  accessibilityLabel={`View ${item.location} location page`}
                  href={pageUrl(`locations/${internalLocation.slug}`)}
                  style={styles.locationWebsiteLink}
                  onPress={(event) => { event.preventDefault(); onLocation(internalLocation.slug); }}
                >
                  <Text style={[styles.location, styles.linkedLocation]}>{item.location}</Text>
                </Pressable>
              ) : <Text style={styles.location}>{item.location}</Text>}
              <View style={styles.venueMeta}>
                {item.time ? <Text style={[styles.time, compact && styles.compactTime]}>{item.time}</Text> : null}
                {item.websiteurl ? <Pressable
                  accessibilityRole="link"
                  accessibilityLabel={`Open ${item.location} website`}
                  style={[styles.websiteLink, compact && styles.compactDealAction]}
                  onPress={() => Linking.openURL(item.websiteurl)}
                >
                  <GlobeIcon compact={compact} />
                </Pressable> : null}
                {item.location !== 'Venue to confirm' && <Pressable
                  accessibilityRole="link"
                  accessibilityLabel={`Open ${item.location} in Google Maps`}
                  style={[styles.mapLink, compact && styles.compactDealAction]}
                  onPress={() => Linking.openURL(getMapsUrl(item))}
                >
                  <MapPinIcon compact={compact} />
                </Pressable>}
                <FacebookLink url={item.facebookurl} name={item.location} compact={compact} />
                {item.instagramurl ? (
                  <Pressable
                    accessibilityRole="link"
                    accessibilityLabel={`Open ${item.location} on Instagram`}
                    style={[styles.dealSocialLink, compact && styles.compactDealAction]}
                    onPress={() => Linking.openURL(item.instagramurl)}
                  >
                    <View style={[styles.dealInstagramIcon, compact && styles.compactDealInstagramIcon]}>
                      <View style={[styles.dealInstagramLens, compact && styles.compactDealInstagramLens]} />
                      <View style={[styles.dealInstagramDot, compact && styles.compactDealInstagramDot]} />
                    </View>
                  </Pressable>
                ) : null}
              </View>
            </View>
            <Text style={styles.description}>{item.deal}</Text>
          </View>
        </View>;
      }) : (
        <Text style={styles.empty}>Nothing listed yet. Check back soon!</Text>
      )}
    </View>
  );
}

function LocationPage({ location, deals, compact, onToday, todayHref }) {
  const locationDeals = deals.filter((item) => item.location === location.name);
  const details = { ...location, ...(locationDeals[0] || {}) };
  const typeLabel = { activity: 'ACTIVITY', special: 'SPECIAL', 'happy hour': 'HAPPY HOUR', event: 'EVENT' };

  return (
    <ScrollView key={location.slug} dataSet={{ fadePage: 'true' }} style={styles.scroll} contentContainerStyle={[styles.locationContent, compact && styles.compactLocationContent]}>
      <View style={styles.locationHero}>
        <Text style={styles.contactKicker}>LOCATION</Text>
        <Text accessibilityRole="header" aria-level="1" style={[styles.locationTitle, compact && styles.compactLocationTitle]}>{location.name.toUpperCase()}</Text>
        <View style={styles.rule}><View style={styles.ruleDiamond} /></View>
        <View style={styles.locationActions}>
          {details.websiteurl ? <Pressable accessibilityRole="link" style={styles.locationAction} onPress={() => Linking.openURL(details.websiteurl)}>
            <GlobeIcon compact />
            <Text style={styles.locationActionText}>WEBSITE</Text>
          </Pressable> : null}
          {details.mapurl ? <Pressable accessibilityRole="link" style={styles.locationAction} onPress={() => Linking.openURL(details.mapurl)}>
            <MapPinIcon compact />
            <Text style={styles.locationActionText}>MAPS</Text>
          </Pressable> : null}
          <FacebookLink url={details.facebookurl} name={location.name} showLabel />
          {details.instagramurl ? <Pressable accessibilityRole="link" style={styles.locationAction} onPress={() => Linking.openURL(details.instagramurl)}>
            <View style={[styles.dealInstagramIcon, styles.compactDealInstagramIcon]}><View style={[styles.dealInstagramLens, styles.compactDealInstagramLens]} /><View style={[styles.dealInstagramDot, styles.compactDealInstagramDot]} /></View>
            <Text style={styles.locationActionText}>INSTAGRAM</Text>
          </Pressable> : null}
        </View>
      </View>

      <View style={[styles.locationListingsCard, compact && styles.compactLocationListingsCard]}>
        <Text style={styles.locationListingsKicker}>THE WEEK</Text>
        <Text accessibilityRole="header" aria-level="2" style={styles.locationListingsTitle}>ACTIVITIES & EVENTS</Text>
        {locationDeals.length ? locationDeals.map((item, index) => (
          <View key={`${item.day}-${item.type}-${item.deal}-${item.time}`} style={[styles.locationListing, index > 0 && styles.locationListingBorder]}>
            <View style={styles.locationListingTop}>
              <Text style={styles.locationDay}>{item.day.toUpperCase()}</Text>
              <View style={styles.locationListingMeta}>
                <Text style={styles.locationType}>{typeLabel[item.type]}</Text>
                <Text style={[styles.time, compact && styles.compactTime]}>{item.time}</Text>
              </View>
            </View>
            <Text style={styles.locationDealText}>{item.deal}</Text>
          </View>
        )) : <Text style={styles.empty}>No recurring listings yet.</Text>}
      </View>
      <Pressable accessibilityRole="link" href={todayHref} style={styles.backToTodayButton} onPress={(event) => { event.preventDefault(); onToday(); }}>
        <Text style={styles.backToTodayArrow}>←</Text>
        <Text style={styles.backToTodayText}>BACK TO TODAY</Text>
      </Pressable>
    </ScrollView>
  );
}

function SideMenu({ open, onClose, activeDay, onSelect, onContact, contactActive, onAbout, aboutActive, onOutside, outsideActive, onLocation, locationActive, locations }) {
  const [locationsOpen, setLocationsOpen] = useState(Boolean(locationActive));
  if (!open) return null;
  return (
    <View style={styles.menuLayer}>
      <Pressable aria-label="Close menu" style={styles.scrim} onPress={onClose} />
      <View style={styles.menu}>
        <View style={styles.menuTop}>
          <View>
            <Text style={styles.menuKicker}>YOU'RE IN</Text>
            <Text style={styles.menuLogo}>THE BUBBLE</Text>
          </View>
          <Pressable aria-label="Close menu" style={styles.closeButton} onPress={onClose}><Icon>×</Icon></Pressable>
        </View>
        <Text style={styles.menuLabel}>JUMP TO A DAY</Text>
        <View style={styles.dayLinks}>
          {DAYS.map((day, index) => (
            <Pressable accessibilityRole="link" href={pageUrl(`${day.toLowerCase()}`)} key={day} style={[styles.dayLink, day === activeDay && styles.activeDayLink]} onPress={(event) => { event.preventDefault(); onSelect(index); }}>
              <Text style={styles.dayNumber}>0{index + 1}</Text>
              <Text style={[styles.dayName, day === activeDay && styles.activeDayName]}>{day}</Text>
              <Text style={styles.dayArrow}>→</Text>
            </Pressable>
          ))}
        </View>
        <Text style={styles.menuLabel}>MORE</Text>
        <Pressable accessibilityRole="button" accessibilityState={{ expanded: locationsOpen }} style={[styles.dayLink, locationActive && styles.activeDayLink]} onPress={() => setLocationsOpen((value) => !value)}>
          <Text style={styles.dayNumber}>◆</Text>
          <Text style={[styles.dayName, locationActive && styles.activeDayName]}>Bubble Locations</Text>
          <Text style={[styles.dayArrow, styles.locationsMenuArrow, locationsOpen && styles.locationsMenuArrowOpen]}>›</Text>
        </Pressable>
        {locationsOpen ? <View style={styles.locationMenuList}>
          {locations.map((location) => (
            <Pressable accessibilityRole="link" href={pageUrl(`locations/${location.slug}`)} key={location.slug} style={[styles.locationMenuLink, locationActive === location.slug && styles.activeLocationMenuLink]} onPress={(event) => { event.preventDefault(); onLocation(location.slug); }}>
              <Text style={[styles.locationMenuName, locationActive === location.slug && styles.activeLocationMenuName]}>{location.name}</Text>
              <Text style={styles.dayArrow}>→</Text>
            </Pressable>
          ))}
        </View> : null}
        <Pressable accessibilityRole="link" href={pageUrl('beyond-the-bubble')} style={[styles.dayLink, outsideActive && styles.activeDayLink]} onPress={(event) => { event.preventDefault(); onOutside(); }}>
          <Text style={styles.dayNumber}>✦</Text>
          <Text style={[styles.dayName, outsideActive && styles.activeDayName]}>Beyond the Bubble</Text>
          <Text style={styles.dayArrow}>→</Text>
        </Pressable>
        <Pressable accessibilityRole="link" href={pageUrl('about')} style={[styles.dayLink, aboutActive && styles.activeDayLink]} onPress={(event) => { event.preventDefault(); onAbout(); }}>
          <Text style={styles.dayNumber}>✦</Text>
          <Text style={[styles.dayName, aboutActive && styles.activeDayName]}>About</Text>
          <Text style={styles.dayArrow}>→</Text>
        </Pressable>
        <Pressable accessibilityRole="link" href={pageUrl('contact')} style={[styles.dayLink, contactActive && styles.activeDayLink]} onPress={(event) => { event.preventDefault(); onContact(); }}>
          <Text style={styles.dayNumber}>✦</Text>
          <Text style={[styles.dayName, contactActive && styles.activeDayName]}>Contact</Text>
          <Text style={styles.dayArrow}>→</Text>
        </Pressable>
      </View>
    </View>
  );
}

export default function App() {
  const { width } = useWindowDimensions();
  const compact = width < 940;
  const getTodayIndex = () => (new Date().getDay() + 6) % 7;
  const todayIndex = getTodayIndex();
  const initialSlug = appPath().split('/').filter(Boolean)[0]?.toLowerCase();
  const initialLocation = locationFromPath(appPath());
  const initialDayIndex = DAYS.findIndex((item) => item.toLowerCase() === initialSlug);
  const [dayIndex, setDayIndex] = useState(initialDayIndex >= 0 ? initialDayIndex : todayIndex);
  const [menuOpen, setMenuOpen] = useState(false);
  const [page, setPage] = useState(initialLocation ? 'location' : ['about', 'contact', 'beyond-the-bubble'].includes(initialSlug) ? initialSlug : 'days');
  const [locationSlug, setLocationSlug] = useState(initialLocation?.slug || null);
  const [deals, setDeals] = useState(BUNDLED_DEALS);
  const [locations, setLocations] = useState([...new Set(BUNDLED_DEALS.map((item) => item.location))].sort());
  const [locationDetails, setLocationDetails] = useState([]);
  const [constructionOpen, setConstructionOpen] = useState(SHOW_CONSTRUCTION_NOTICE);
  const touchStart = useRef(null);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}deals.csv`)
      .then((response) => {
        if (!response.ok) throw new Error('Could not load deals.csv');
        return response.text();
      })
      .then((text) => setDeals(parseCSV(text)))
      .catch(() => { /* Keep the bundled fallback data if the CSV cannot load. */ });
  }, []);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}locations.json`)
      .then((response) => {
        if (!response.ok) throw new Error('Could not load locations.json');
        return response.json();
      })
      .then((items) => setLocations(items))
      .catch(() => { /* Keep fallback location names if the index cannot load. */ });
  }, []);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}location-details.json`)
      .then((response) => {
        if (!response.ok) throw new Error('Could not load location-details.json');
        return response.json();
      })
      .then((items) => setLocationDetails(items))
      .catch(() => { /* Location links appear after the generated index loads. */ });
  }, []);

  useEffect(() => {
    const handleHistory = () => {
      const slug = appPath().split('/').filter(Boolean)[0]?.toLowerCase();
      const pathLocation = locationFromPath(appPath());
      const index = DAYS.findIndex((item) => item.toLowerCase() === slug);
      if (index >= 0) { setDayIndex(index); setPage('days'); }
      else if (pathLocation) { setLocationSlug(pathLocation.slug); setPage('location'); }
      else if (['about', 'contact', 'beyond-the-bubble'].includes(slug)) setPage(slug);
      else { setDayIndex(todayIndex); setPage('days'); }
    };
    window.addEventListener('popstate', handleHistory);
    return () => window.removeEventListener('popstate', handleHistory);
  }, [todayIndex]);

  const goTo = (index) => {
    const nextIndex = (index + 7) % 7;
    setDayIndex(nextIndex);
    setPage('days');
    setMenuOpen(false);
    navigate(`${DAYS[nextIndex].toLowerCase()}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const day = DAYS[dayIndex];
  const dayDeals = deals.filter((item) => item.day === day);
  const activities = dayDeals.filter((item) => item.type === 'activity');
  const food = dayDeals.filter((item) => ['special', 'happy hour'].includes(item.type));
  const recurringEvents = dayDeals.filter((item) => item.type === 'event');
  const selectedLocation = locationDetails.find((item) => item.slug === locationSlug) || {
    name: (locationSlug || 'location').split('-').map((part) => part.charAt(0).toUpperCase() + part.slice(1)).join(' '),
    slug: locationSlug || 'location',
  };

  const showContact = () => {
    setPage('contact');
    setMenuOpen(false);
    navigate('contact');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showInfo = (slug) => {
    setPage(slug);
    setMenuOpen(false);
    navigate(slug);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showLocation = (slug) => {
    setLocationSlug(slug);
    setPage('location');
    setMenuOpen(false);
    navigate(`locations/${slug}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleTouchStart = (event) => {
    const touch = event.nativeEvent.touches[0];
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (event) => {
    if (!touchStart.current) return;
    const touch = event.nativeEvent.changedTouches[0];
    const dx = touch.clientX - touchStart.current.x;
    const dy = touch.clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.25) {
      goTo(dayIndex + (dx < 0 ? 1 : -1));
    }
  };

  useEffect(() => {
    const selectedLocation = locationDetails.find((item) => item.slug === locationSlug);
    const pageName = page === 'beyond-the-bubble' ? 'Beyond the Bubble' : page === 'about' ? 'About' : page === 'contact' ? 'Contact' : selectedLocation?.name || 'Location';
    const pageTitle = !appPath() ? homeTitle : page === 'days'
      ? `${day} Activities & Events | The Bubble and Beyond`
      : `${pageName} | The Bubble and Beyond`;
    const description = page === 'days'
      ? `Find ${day} activities, live music, markets, and food specials in The Villages, Florida.`
      : page === 'beyond-the-bubble'
        ? 'Explore Florida day trips, springs, restaurants and live entertainment in a searchable list and map.'
      : page === 'about'
        ? 'About The Bubble and Beyond, a guide to weekly activities, live music, markets, and food specials in The Villages, Florida.'
        : page === 'contact'
          ? 'Contact The Bubble and Beyond with an activity, special, event, or correction.'
            : `See activities, specials, and events for ${selectedLocation?.name || 'this location'}.`;
    document.title = pageTitle;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', pageTitle);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
    document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', pageTitle);
    document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', description);

    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) { canonical = document.createElement('link'); canonical.rel = 'canonical'; document.head.appendChild(canonical); }
    canonical.href = canonicalUrl;
    let ogUrl = document.querySelector('meta[property="og:url"]');
    if (!ogUrl) { ogUrl = document.createElement('meta'); ogUrl.setAttribute('property', 'og:url'); document.head.appendChild(ogUrl); }
    ogUrl.setAttribute('content', canonicalUrl);

    const schema = {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'The Bubble and Beyond',
      url: window.location.origin + base,
      description: 'Weekly activities, live music, markets, and food specials.',
    };
    let schemaTag = document.getElementById('site-structured-data');
    if (!schemaTag) { schemaTag = document.createElement('script'); schemaTag.id = 'site-structured-data'; schemaTag.type = 'application/ld+json'; document.head.appendChild(schemaTag); }
    schemaTag.textContent = JSON.stringify(schema);
  }, [day, page, locationSlug, locationDetails]);

  return (
    <View style={styles.app}>
      <View style={[styles.header, compact && styles.compactHeader]}>
        <Pressable aria-label="Open day menu" style={[styles.menuButton, compact && styles.compactMenuButton]} onPress={() => setMenuOpen(true)}>
          <View style={styles.menuLine} /><View style={styles.menuLine} /><View style={styles.menuLine} />
        </Pressable>
        <a
          href={pageUrl(DAYS[todayIndex].toLowerCase())}
          aria-label="The Bubble and Beyond — View today’s deals and activities"
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            goTo(getTodayIndex());
          }}
        >
          <img
            style={{ display: 'block' }}
            src={logoSrc}
            alt="The Bubble and Beyond"
            width={compact ? 106 : 130}
            height={compact ? 106 : 130}
            onError={({ currentTarget }) => {
              if (currentTarget.src === logoSrc) currentTarget.src = base + 'images/bubble-icon-512.png';
            }}
          />
        </a>
        {!compact ? <View style={styles.headerBadge}><Text style={styles.headerBadgeText}>THE VILLAGES, FL</Text></View> : null}
      </View>

      {page === 'days' && (
        <a className="beyondBanner" href={pageUrl('beyond-the-bubble')}>
          <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
            <circle cx="12" cy="12" r="10" />
            <path d="M17 7l-3 7-7 3 3-7z" strokeLinejoin="round" />
          </svg>
          <span>
            <strong>Beyond the Bubble</strong>
            <span>Explore Florida day trips on the map</span>
          </span>
          <span aria-hidden="true" className="beyondArrow">→</span>
        </a>
      )}
      {page === 'days' ? <ScrollView
        key={day}
        dataSet={{ fadePage: 'true' }}
        style={styles.scroll}
        contentContainerStyle={[styles.content, compact && styles.compactContent]}
        onTouchStart={compact ? handleTouchStart : undefined}
        onTouchEnd={compact ? handleTouchEnd : undefined}
        onTouchCancel={compact ? () => { touchStart.current = null; } : undefined}
      >
        <View dataSet={{ landscape: "course" }} style={[styles.dayHero, compact && styles.compactDayHero]}>
          <Text accessibilityRole="header" aria-level="1" style={[styles.dayTitle, compact && styles.compactDayTitle]}>{day}</Text>
          <View style={styles.rule}><View style={styles.ruleDiamond} /></View>
          <Text style={styles.heroLastUpdated}>LAST UPDATED {LAST_UPDATED.toUpperCase()}</Text>
        </View>

        <View style={[styles.grid, compact && styles.compactGrid]}>
          <DealSection title="Activities & Clubs" eyebrow="GET INVOLVED" deals={activities} accent="red" compact={compact} onLocation={showLocation} locations={locationDetails} />
          <DealSection title="Music & Entertainment" eyebrow="WHAT'S ON" deals={recurringEvents} accent="green" compact={compact} onLocation={showLocation} locations={locationDetails} />
          <DealSection title="Food & Drink" eyebrow="LOCAL FLAVORS" deals={food} accent="gold" compact={compact} onLocation={showLocation} locations={locationDetails} />
        </View>

        <View style={[styles.footerNote, compact && styles.compactFooterNote]}>
          <Text style={styles.footerMark}>B&B</Text>
          <Text style={styles.footerText}>Check dates for monthly and alternating events. Confirm times and participation requirements with the venue.</Text>
        </View>
        <View style={styles.attribution}>
          <View style={styles.byline}>
            <Text style={styles.bylineText}>CURATED BY MARTY BOGDAN</Text>
          </View>
        </View>
      </ScrollView> : page === 'location' ? <LocationPage location={selectedLocation} deals={deals} compact={compact} onToday={() => goTo(todayIndex)} todayHref={pageUrl(`${DAYS[todayIndex].toLowerCase()}`)} /> : page === 'contact' ? <ScrollView key="contact" dataSet={{ fadePage: 'true' }} style={styles.scroll} contentContainerStyle={[styles.contactContent, compact && styles.compactContactContent]}>
        <View style={styles.contactHero}>
          <Text style={styles.contactKicker}>SAY HELLO</Text>
          <Text accessibilityRole="header" aria-level="1" style={[styles.contactTitle, compact && styles.compactContactTitle]}>CONTACT</Text>
          <View style={styles.rule}><View style={styles.ruleDiamond} /></View>
          <Text style={[styles.subtitle, styles.contactIntro]}>Am I missing your business? Did I get something wrong?</Text>
        </View>
        <View style={[styles.contactCard, compact && styles.compactCard, compact && styles.compactContactCard]}>
          <Text style={styles.contactName}>Marty Bogdan</Text>
          <Text style={styles.contactBio}>Send me new listings or corrections for The Villages, Florida. Include the venue, day, time, and offer.</Text>
          <View style={styles.contactLinks}>
            <Pressable accessibilityRole="link" style={styles.contactLinkRow} onPress={() => Linking.openURL('https://www.facebook.com/share/1A6QjA7VzR/?mibextid=wwXlfr')}>
              <Text style={{ fontSize: 26, fontWeight: "bold", color: "#1877F2" }}>f</Text>
              <View style={styles.contactLinkCopy}>
                <Text style={styles.contactLinkLabel}>FACEBOOK</Text>
                <Text style={styles.contactLinkValue}>Marty Bogdan</Text>
              </View>
            </Pressable>
            <Pressable accessibilityRole="link" style={styles.contactLinkRow} onPress={() => Linking.openURL('mailto:mbogdan190@gmail.com')}>
              <ContactIcon type="email" />
              <View style={styles.contactLinkCopy}>
                <Text style={styles.contactLinkLabel}>EMAIL</Text>
                <Text style={styles.contactLinkValue}>mbogdan190@gmail.com</Text>
              </View>
            </Pressable>
          </View>
        </View>
      </ScrollView> : page === 'beyond-the-bubble' ? (
        <React.Suspense fallback={<Text style={styles.preview}>Loading Florida destinations…</Text>}>
          <Outside />
        </React.Suspense>
      ) : <ScrollView key="about" dataSet={{ fadePage: 'true' }} style={styles.scroll} contentContainerStyle={[styles.contactContent, compact && styles.compactContactContent]}>
        <View style={styles.contactHero}>
          <Text style={styles.contactKicker}>THE VILLAGES, FLORIDA</Text>
          <Text accessibilityRole="header" aria-level="1" style={[styles.contactTitle, compact && styles.compactContactTitle]}>ABOUT</Text>
          <View style={styles.rule}><View style={styles.ruleDiamond} /></View>
          <Text style={[styles.subtitle, styles.contactIntro]}>A simple guide to the deals you can count on</Text>

        </View>
        <View style={[styles.aboutCard, compact && styles.compactCard, compact && styles.compactAboutCard]}>
          <Text style={styles.aboutLead}>The Bubble and Beyond was made to answer one question quickly: what’s happening in and around The Villages today?</Text>
          <Text style={styles.aboutBody}>Its purpose is intentionally simple—no accounts, no feeds, and no frills. Just activities, live music, markets, and food specials organized by day so they are easy to find and use.</Text>
          <View style={styles.aboutCallout}>
            <Text style={styles.aboutCalloutTitle}>LOOKING FOR ONE-OFF EVENTS?</Text>
            <Text style={styles.aboutCalloutText}>Pop-ups, concerts, holiday promotions, and other one-time events are left out. Use each location's social media page to find those timely announcements directly from the source.</Text>
          </View>
          <Text style={styles.aboutBody}>Some activities meet only on specific dates. Check the schedule with the venue before visiting.</Text>
          <View style={styles.trackedSection}>
            <Text style={styles.trackedKicker}>THE DIRECTORY</Text>
            <Text accessibilityRole="header" aria-level="2" style={styles.trackedTitle}>PLACES WE'RE TRACKING</Text>
            <Text style={styles.trackedIntro}>Browse the places in this guide.</Text>
            <View style={styles.trackedGrid}>
              {locations.map((location) => (
                <View key={location} style={[styles.trackedItem, compact && styles.compactTrackedItem]}>
                  <Text style={styles.trackedBullet}>◆</Text>
                  <Text style={styles.trackedName}>{location}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>
      </ScrollView>}

      {page === 'days' && compact ? <View style={styles.mobilePager}>
        <Pressable aria-label="Previous day" style={styles.mobilePagerButton} onPress={() => goTo(dayIndex - 1)}><Text style={styles.mobilePagerArrow}>‹</Text></Pressable>
        <View style={[styles.dots, styles.mobileDots]}>{DAYS.map((item, index) => <Pressable key={item} aria-label={`Go to ${item}`} onPress={() => goTo(index)} style={[styles.dot, index === dayIndex && styles.activeDot]} />)}</View>
        <Pressable aria-label="Next day" style={styles.mobilePagerButton} onPress={() => goTo(dayIndex + 1)}><Text style={styles.mobilePagerArrow}>›</Text></Pressable>
      </View> : null}
      {page === 'days' && !compact ? <Pressable aria-label="Previous day" style={[styles.navButton, styles.prevButton]} onPress={() => goTo(dayIndex - 1)}><Text style={styles.navArrow}>‹</Text></Pressable> : null}
      {page === 'days' && !compact ? <Pressable aria-label="Next day" style={[styles.navButton, styles.nextButton]} onPress={() => goTo(dayIndex + 1)}><Text style={styles.navArrow}>›</Text></Pressable> : null}
      {page === 'days' && !compact ? <View style={styles.dots}>{DAYS.map((item, index) => <Pressable key={item} aria-label={`Go to ${item}`} onPress={() => goTo(index)} style={[styles.dot, index === dayIndex && styles.activeDot]} />)}</View> : null}
      {constructionOpen ? (
        <View style={styles.constructionLayer} accessibilityViewIsModal>
          <Pressable aria-label="Close construction notice" style={styles.constructionScrim} onPress={() => setConstructionOpen(false)} />
          <View accessibilityRole="alert" style={[styles.constructionPopup, compact && styles.compactConstructionPopup]}>
            <Text style={styles.constructionKicker}>A QUICK HEADS UP</Text>
            <Text accessibilityRole="header" aria-level="2" style={styles.constructionTitle}>UNDER CONSTRUCTION</Text>
            <Text style={styles.constructionText}>The Bubble and Beyond is still being built and the listings are a work in progress. Please confirm specials, happy hours, and events with each location before heading out.</Text>
            <Pressable style={styles.constructionButton} onPress={() => setConstructionOpen(false)}>
              <Text style={styles.constructionButtonText}>GOT IT</Text>
            </Pressable>
          </View>
        </View>
      ) : null}
      <SideMenu open={menuOpen} onClose={() => setMenuOpen(false)} activeDay={page === 'days' ? day : null} onSelect={goTo} onContact={showContact} contactActive={page === 'contact'} onOutside={() => showInfo('beyond-the-bubble')} outsideActive={page === 'beyond-the-bubble'} onAbout={() => showInfo('about')} aboutActive={page === 'about'} onLocation={showLocation} locationActive={page === 'location' ? locationSlug : null} locations={locationDetails} />
    </View>
  );
}

const styles = {
  app: { minHeight: '100vh', backgroundColor: '#f4f6ef', color: '#192f2b' },
  scroll: { flex: 1 },
  content: { width: '100%', maxWidth: 1120, alignSelf: 'center', paddingHorizontal: 72, paddingTop: 24, paddingBottom: 130 },
  preview: { textAlign: 'center', padding: 7, backgroundColor: '#e4ecdf', color: '#36533e', fontFamily: 'DM Sans', fontSize: 12 },
  header: { height: 144, borderBottomWidth: 1, borderBottomColor: '#d4ded0', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingHorizontal: 28, backgroundColor: '#153e32', zIndex: 5 },
  compactHeader: { height: 120, paddingHorizontal: 18 },
  menuButton: { position: 'absolute', left: 28, width: 48, height: 48, alignItems: 'center', justifyContent: 'center', borderRadius: 24, borderWidth: 1, borderColor: '#fffef4' },
  compactMenuButton: { left: 16, width: 44, height: 44 },
  menuLine: { width: 20, height: 2, backgroundColor: '#fffef4', marginVertical: 2 },
  headerBadge: { position: 'absolute', right: 28, borderWidth: 1, borderColor: '#e8d6a4', borderRadius: 20, paddingVertical: 7, paddingHorizontal: 12 },
  headerBadgeText: { fontFamily: 'DM Sans', color: '#e8d6a4', fontSize: 9, letterSpacing: 1.5, fontWeight: '700' },
  dayHero: { alignItems: 'center', paddingTop: 15, paddingBottom: 65, borderRadius: 14, marginBottom: 24 },
  dayTitle: { fontFamily: 'Georgia, serif', fontSize: 72, letterSpacing: -2, color: '#173d36', lineHeight: 86, textAlign: 'center' },
  compactContent: { paddingHorizontal: 18, paddingTop: 18, paddingBottom: 110 },
  compactDayTitle: { fontSize: 43, lineHeight: 60, letterSpacing: -1 },
  compactDayHero: { marginBottom: 30, paddingHorizontal: 6 },
  heroLastUpdated: { fontFamily: 'DM Sans', color: '#425f50', fontSize: 9, fontWeight: '700', letterSpacing: 1.6, marginTop: 14 },
  rule: { height: 1, width: 210, backgroundColor: '#38664c', alignItems: 'center', justifyContent: 'center' }, ruleDiamond: { width: 9, height: 9, backgroundColor: '#f4f6ef', borderWidth: 2, borderColor: '#38664c', transform: [{ rotate: '45deg' }] },
  subtitle: { fontFamily: 'Georgia, serif', fontSize: 23, color: '#415e50', marginTop: 13, textAlign: 'center' },
  grid: { flexDirection: 'row', gap: 24, alignItems: 'flex-start' },
  compactGrid: { flexDirection: 'column', gap: 24, width: '100%', maxWidth: 560, alignSelf: 'center' },
  card: { borderRadius: 14, flex: 1, backgroundColor: '#fffef9', borderWidth: 1, borderColor: '#c9d8c3', padding: 24, boxShadow: '0 6px 22px rgba(27,60,41,.07)', minHeight: 320 },
  compactCard: { flex: 0, width: '100%', minHeight: 0, padding: 24, boxShadow: '0 6px 22px rgba(27,60,41,.07)' },
  compactGreenCard: { boxShadow: '0 6px 22px rgba(27,60,41,.07)' },
  compactGoldCard: { boxShadow: '0 6px 22px rgba(27,60,41,.07)' },
  greenCard: { borderColor: '#bcd6cb', boxShadow: '0 6px 22px rgba(27,60,41,.07)' }, cardHeading: { borderBottomWidth: 2, borderBottomColor: '#192f2b', paddingBottom: 17, marginBottom: 5 },
  goldCard: { borderColor: '#ded4bc', boxShadow: '0 6px 22px rgba(27,60,41,.07)' },
  stamp: { borderRadius: 4, alignSelf: 'flex-start', backgroundColor: '#486a40', paddingVertical: 4, paddingHorizontal: 7, marginBottom: 7 },
  greenStamp: { backgroundColor: '#1d5b4f' }, goldStamp: { backgroundColor: '#e3c783' }, stampText: { fontFamily: 'DM Sans', fontWeight: '800', fontSize: 9, color: '#fff9ed', letterSpacing: 2 }, goldStampText: { color: '#173d36' },
  cardTitle: { fontFamily: 'Georgia, serif', fontSize: 28, color: '#192f2b', letterSpacing: 1 },
  deal: { flexDirection: 'row', gap: 13, paddingVertical: 18 }, dealBorder: { borderTopWidth: 1, borderTopColor: '#dbe3d7' }, bullet: { color: '#486a40', fontSize: 10, marginTop: 5 }, greenText: { color: '#1d5b4f' }, goldText: { color: '#936927' }, dealCopy: { flex: 1 },
  locationRow: { alignItems: 'flex-start', gap: 8, width: '100%' },
  venueMeta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 7 },
  location: { width: '100%', fontFamily: 'DM Sans', fontWeight: '800', color: '#192f2b', fontSize: 15, lineHeight: 20, letterSpacing: .4 },
  locationWebsiteLink: { alignSelf: 'flex-start', maxWidth: '100%', borderBottomWidth: 1, borderBottomColor: '#8b9487' },
  linkedLocation: { width: 'auto' },
  websiteLink: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  globeIcon: { width: 17, height: 17, borderWidth: 2, borderColor: '#173d36', borderRadius: 17, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  compactGlobeIcon: { width: 20, height: 20, borderWidth: 2.5, borderRadius: 20 },
  globeMeridian: { width: 7, height: '100%', borderLeftWidth: 1, borderRightWidth: 1, borderColor: '#173d36', borderRadius: 7 },
  compactGlobeMeridian: { width: 8, borderLeftWidth: 1.5, borderRightWidth: 1.5 },
  globeEquator: { position: 'absolute', width: '100%', height: 1.5, backgroundColor: '#173d36' },
  mapLink: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  mapPin: { width: 17, height: 17, borderWidth: 2, borderColor: '#38664c', borderTopLeftRadius: 10, borderTopRightRadius: 10, borderBottomRightRadius: 10, transform: [{ rotate: '-45deg' }], alignItems: 'center', justifyContent: 'center' },
  compactMapPin: { width: 20, height: 20, borderWidth: 2.5 },
  mapPinDot: { width: 5, height: 5, borderRadius: 5, backgroundColor: '#38664c' },
  compactMapPinDot: { width: 6, height: 6, borderRadius: 6 },
  facebookIcon: { backgroundColor: '#173d36', color: '#fff', borderRadius: 10, width: 20, height: 20, fontFamily: 'Arial', fontWeight: 'bold', fontSize: 19, lineHeight: 23, textAlign: 'center' },
  dealSocialLink: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  compactDealAction: { width: 42, height: 42, borderRadius: 22 },
  dealInstagramIcon: { width: 16, height: 16, borderWidth: 2, borderColor: '#173d36', borderRadius: 5, alignItems: 'center', justifyContent: 'center' },
  compactDealInstagramIcon: { width: 20, height: 20, borderWidth: 2.5, borderRadius: 6 },
  dealInstagramLens: { width: 6, height: 6, borderWidth: 1.5, borderColor: '#173d36', borderRadius: 6 },
  compactDealInstagramLens: { width: 8, height: 8, borderWidth: 2, borderRadius: 8 },
  dealInstagramDot: { position: 'absolute', right: 1.5, top: 1.5, width: 2.5, height: 2.5, borderRadius: 3, backgroundColor: '#38664c' },
  compactDealInstagramDot: { right: 2, top: 2, width: 3.5, height: 3.5, borderRadius: 4 },
  time: { fontFamily: 'DM Sans', fontSize: 10, fontWeight: '700', color: '#7c6b56', backgroundColor: '#eee1ca', paddingVertical: 6, paddingHorizontal: 9, letterSpacing: .6 },
  compactTime: { fontSize: 12, paddingVertical: 8, paddingHorizontal: 11 },
  description: { fontFamily: 'Georgia, serif', color: '#344b41', fontSize: 13, lineHeight: 20, marginTop: 6 }, empty: { fontFamily: 'Georgia, serif', color: '#415e50', fontSize: 13, fontStyle: 'italic', marginTop: 22, lineHeight: 21 },
  footerNote: { flexDirection: 'row', alignItems: 'center', alignSelf: 'center', marginTop: 52, maxWidth: 540, gap: 14 }, footerMark: { fontFamily: 'Georgia, serif', color: '#38664c', fontSize: 15, letterSpacing: 0, borderWidth: 1, borderColor: '#38664c', borderRadius: 30, width: 52, height: 52, textAlign: 'center', lineHeight: 48 }, footerText: { flex: 1, fontFamily: 'DM Sans', color: '#415e50', fontSize: 11, lineHeight: 17, letterSpacing: .3 },
  compactFooterNote: { width: '100%', maxWidth: 520, marginTop: 38, paddingHorizontal: 4, gap: 12 },
  attribution: { alignSelf: 'center', alignItems: 'center', marginTop: 25, gap: 5 },
  byline: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bylineText: { fontFamily: 'DM Sans', color: '#536a5a', fontSize: 8, fontWeight: '700', letterSpacing: 1.5 },
  bylineInstagramLink: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#173d36', alignItems: 'center', justifyContent: 'center' },
  bylineInstagramIcon: { width: 12, height: 12, borderWidth: 1.5, borderColor: '#f8efdf', borderRadius: 4, alignItems: 'center', justifyContent: 'center' },
  bylineInstagramLens: { width: 4.5, height: 4.5, borderWidth: 1, borderColor: '#f8efdf', borderRadius: 5 },
  bylineInstagramDot: { position: 'absolute', right: 1.5, top: 1.5, width: 1.5, height: 1.5, borderRadius: 2, backgroundColor: '#e3c783' },
  locationContent: { width: '100%', maxWidth: 860, alignSelf: 'center', paddingHorizontal: 72, paddingTop: 55, paddingBottom: 110 },
  compactLocationContent: { paddingHorizontal: 18, paddingTop: 38, paddingBottom: 75 },
  locationHero: { alignItems: 'center', marginBottom: 38 },
  locationTitle: { maxWidth: 760, fontFamily: 'Georgia, serif', color: '#173d36', fontSize: 65, lineHeight: 78, letterSpacing: 2, textAlign: 'center', marginTop: 6 },
  compactLocationTitle: { fontSize: 32, lineHeight: 42, letterSpacing: 1 },
  locationActions: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 25 },
  locationAction: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: '#fffef9', borderWidth: 1, borderColor: '#d4ded0', paddingVertical: 8, paddingHorizontal: 13 },
  locationActionText: { fontFamily: 'DM Sans', color: '#173d36', fontSize: 9, lineHeight: 13, fontWeight: '800', letterSpacing: 1.2 },
  locationListingsCard: { width: '100%', maxWidth: 560, alignSelf: 'center', backgroundColor: '#fffef9', borderWidth: 1, borderColor: '#1d5b4f', padding: 36, boxShadow: '0 6px 22px rgba(27,60,41,.07)' },
  compactLocationListingsCard: { padding: 24, boxShadow: '0 6px 22px rgba(27,60,41,.07)' },
  locationListingsKicker: { fontFamily: 'DM Sans', color: '#38664c', fontSize: 9, fontWeight: '800', letterSpacing: 2 },
  locationListingsTitle: { fontFamily: 'Georgia, serif', color: '#173d36', fontSize: 32, lineHeight: 41, letterSpacing: 1, marginTop: 5, marginBottom: 12 },
  locationListing: { paddingVertical: 20 },
  locationListingBorder: { borderTopWidth: 1, borderTopColor: '#dbe3d7' },
  locationListingTop: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  locationListingMeta: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  locationDay: { fontFamily: 'DM Sans', color: '#173d36', fontSize: 14, lineHeight: 20, fontWeight: '800', letterSpacing: 1 },
  locationType: { fontFamily: 'DM Sans', color: '#38664c', fontSize: 8, lineHeight: 12, fontWeight: '800', letterSpacing: 1.2 },
  locationDealText: { fontFamily: 'Georgia, serif', color: '#344b41', fontSize: 14, lineHeight: 22, marginTop: 9 },
  backToTodayButton: { alignSelf: 'center', minHeight: 50, flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 36, borderWidth: 1, borderColor: '#173d36', paddingVertical: 11, paddingHorizontal: 18 },
  backToTodayArrow: { color: '#38664c', fontSize: 20, lineHeight: 24, fontWeight: '800' },
  backToTodayText: { fontFamily: 'DM Sans', color: '#173d36', fontSize: 10, lineHeight: 15, fontWeight: '800', letterSpacing: 1.4 },
  contactContent: { width: '100%', maxWidth: 760, alignSelf: 'center', paddingHorizontal: 72, paddingTop: 55, paddingBottom: 100 },
  compactContactContent: { paddingHorizontal: 18, paddingTop: 38, paddingBottom: 70 },
  contactHero: { alignItems: 'center', marginBottom: 40 },
  contactKicker: { fontFamily: 'DM Sans', color: '#38664c', fontSize: 10, fontWeight: '800', letterSpacing: 2.5 },
  contactTitle: { fontFamily: 'Georgia, serif', color: '#173d36', fontSize: 82, lineHeight: 100, letterSpacing: 3 },
  compactContactTitle: { fontSize: 37, lineHeight: 54 },
  contactIntro: { maxWidth: 470, textAlign: 'center' },
  contactCard: { width: '100%', backgroundColor: '#fffef9', borderWidth: 1, borderColor: '#1d5b4f', padding: 34, boxShadow: '0 6px 22px rgba(27,60,41,.07)' },
  compactContactCard: { boxShadow: '0 6px 22px rgba(27,60,41,.07)' },
  contactLabel: { fontFamily: 'DM Sans', color: '#38664c', fontSize: 9, fontWeight: '800', letterSpacing: 2 },
  contactName: { fontFamily: 'Georgia, serif', color: '#173d36', fontSize: 40, lineHeight: 50, marginTop: 3 },
  contactBio: { fontFamily: 'Georgia, serif', color: '#3f493f', fontSize: 13, lineHeight: 22, maxWidth: 520, marginTop: 8 },
  contactCopy: { fontFamily: 'Georgia, serif', color: '#766a59', fontSize: 11, lineHeight: 19, maxWidth: 520, marginTop: 14, marginBottom: 24 },
  contactLinks: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  contactLinkRow: { flex: 1, minWidth: 220, minHeight: 88, flexDirection: 'row', alignItems: 'center', gap: 14, backgroundColor: '#f2e5ce', borderWidth: 1, borderColor: '#d5c4a8', paddingHorizontal: 16, paddingVertical: 14 },
  contactIconBadge: { width: 48, height: 48, borderRadius: 24, backgroundColor: '#173d36', alignItems: 'center', justifyContent: 'center' },
  instagramIcon: { width: 23, height: 23, borderWidth: 2, borderColor: '#f8efdF', borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  instagramLens: { width: 9, height: 9, borderWidth: 2, borderColor: '#f8efdf', borderRadius: 9 },
  instagramDot: { position: 'absolute', right: 3, top: 3, width: 3, height: 3, borderRadius: 3, backgroundColor: '#e3c783' },
  emailIcon: { color: '#f8efdf', fontSize: 25, lineHeight: 29 },
  contactLinkCopy: { flex: 1 },
  contactLinkLabel: { fontFamily: 'DM Sans', color: '#987f61', fontSize: 8, fontWeight: '800', letterSpacing: 1.4, marginBottom: 4 },
  contactLinkValue: { fontFamily: 'DM Sans', color: '#173d36', fontSize: 12, fontWeight: '700' },
  aboutCard: { width: '100%', backgroundColor: '#fffef9', borderWidth: 1, borderColor: '#486a40', padding: 36, boxShadow: '0 6px 22px rgba(27,60,41,.07)' },
  compactAboutCard: { boxShadow: '0 6px 22px rgba(27,60,41,.07)' },
  aboutLead: { fontFamily: 'Georgia, serif', color: '#173d36', fontSize: 20, lineHeight: 31, fontWeight: '700', marginBottom: 20 },
  aboutBody: { fontFamily: 'Georgia, serif', color: '#62584a', fontSize: 13, lineHeight: 23 },
  aboutCallout: { backgroundColor: '#173d36', padding: 22, marginVertical: 25 },
  aboutCalloutTitle: { fontFamily: 'DM Sans', color: '#e3c783', fontSize: 9, fontWeight: '800', letterSpacing: 2, marginBottom: 9 },
  aboutCalloutText: { fontFamily: 'Georgia, serif', color: '#f8efdf', fontSize: 13, lineHeight: 22 },
  trackedSection: { borderTopWidth: 2, borderTopColor: '#173d36', marginTop: 28, paddingTop: 26 },
  trackedKicker: { fontFamily: 'DM Sans', color: '#38664c', fontSize: 8, fontWeight: '800', letterSpacing: 2 },
  trackedTitle: { fontFamily: 'Georgia, serif', color: '#173d36', fontSize: 29, letterSpacing: 1, marginTop: 5 },
  trackedIntro: { fontFamily: 'Georgia, serif', color: '#746754', fontSize: 11, lineHeight: 18, marginTop: 5, marginBottom: 18 },
  trackedGrid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -6 },
  trackedItem: { width: '50%', flexDirection: 'row', alignItems: 'flex-start', gap: 8, paddingHorizontal: 6, paddingVertical: 7 },
  compactTrackedItem: { width: '100%' },
  trackedBullet: { color: '#e1ad43', fontSize: 7, marginTop: 4 },
  trackedName: { flex: 1, fontFamily: 'DM Sans', color: '#173d36', fontSize: 11, lineHeight: 16, fontWeight: '700', letterSpacing: .4 },
  constructionLayer: { position: 'fixed', inset: 0, zIndex: 50, alignItems: 'center', justifyContent: 'center', padding: 20 },
  constructionScrim: { position: 'absolute', inset: 0, backgroundColor: 'rgba(13,31,27,.68)' },
  constructionPopup: { width: '100%', maxWidth: 510, backgroundColor: '#e3c783', borderWidth: 2, borderColor: '#173d36', padding: 34, boxShadow: '0 6px 22px rgba(27,60,41,.07)' },
  compactConstructionPopup: { padding: 25, boxShadow: '0 6px 22px rgba(27,60,41,.07)' },
  constructionKicker: { fontFamily: 'DM Sans', color: '#7b3d2f', fontSize: 9, fontWeight: '800', letterSpacing: 2.2, marginBottom: 8 },
  constructionTitle: { fontFamily: 'Georgia, serif', color: '#173d36', fontSize: 38, lineHeight: 47, letterSpacing: 1 },
  constructionText: { fontFamily: 'Georgia, serif', color: '#3f493f', fontSize: 13, lineHeight: 22, marginTop: 12 },
  constructionButton: { alignSelf: 'flex-start', backgroundColor: '#173d36', paddingVertical: 11, paddingHorizontal: 22, marginTop: 23 },
  constructionButtonText: { fontFamily: 'DM Sans', color: '#fff9ed', fontSize: 10, fontWeight: '800', letterSpacing: 1.5 },
  navButton: { position: 'fixed', top: '50%', width: 48, height: 64, backgroundColor: '#173d36', alignItems: 'center', justifyContent: 'center', zIndex: 8 }, prevButton: { left: 0 }, nextButton: { right: 0 }, navArrow: { color: '#fff9ed', fontSize: 42, fontFamily: 'serif', lineHeight: 44 },
  mobilePager: { position: 'fixed', bottom: 14, left: '50%', transform: [{ translateX: '-50%' }], zIndex: 9, flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#173d36', borderRadius: 30, padding: 4, boxShadow: '0 3px 12px rgba(20,35,30,.2)' },
  mobilePagerButton: { width: 38, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 22, backgroundColor: '#21483f' },
  mobilePagerArrow: { color: '#fff9ed', fontSize: 31, fontFamily: 'serif', lineHeight: 34 },
  mobileDots: { position: 'relative', bottom: 'auto', left: 'auto', transform: [], boxShadow: 'none', paddingHorizontal: 7, paddingVertical: 8 },
  dots: { position: 'fixed', bottom: 22, left: '50%', transform: [{ translateX: '-50%' }], backgroundColor: '#173d36', borderRadius: 30, paddingVertical: 11, paddingHorizontal: 15, flexDirection: 'row', gap: 8, zIndex: 9, boxShadow: '0 3px 12px rgba(20,35,30,.2)' }, dot: { width: 7, height: 7, borderRadius: 7, backgroundColor: '#82958d' }, activeDot: { backgroundColor: '#e3c783', width: 21 },
  menuLayer: { position: 'fixed', inset: 0, zIndex: 20, flexDirection: 'row' }, scrim: { position: 'absolute', inset: 0, backgroundColor: 'rgba(13,31,27,.62)' }, menu: { width: 'min(400px, 90vw)', height: '100%', backgroundColor: '#173d36', padding: 30, boxShadow: '8px 0 30px rgba(0,0,0,.2)', overflowY: 'auto' },
  menuTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', paddingBottom: 28, borderBottomWidth: 1, borderBottomColor: '#47665f' }, menuKicker: { fontFamily: 'DM Sans', color: '#e3c783', fontSize: 9, letterSpacing: 2 }, menuLogo: { fontFamily: 'Georgia, serif', color: '#fff9ed', fontSize: 23, letterSpacing: 1 }, closeButton: { width: 40, height: 40, borderWidth: 1, borderColor: '#718b84', alignItems: 'center', justifyContent: 'center' }, icon: { color: '#fff9ed', fontSize: 28, lineHeight: 30 },
  menuLabel: { fontFamily: 'DM Sans', color: '#91a69f', fontSize: 9, letterSpacing: 2, marginTop: 25, marginBottom: 8 }, dayLinks: { gap: 1 }, dayLink: { flexDirection: 'row', height: 48, alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#34564e' }, activeDayLink: { backgroundColor: '#21483f' }, dayNumber: { fontFamily: 'DM Sans', color: '#e3c783', fontSize: 9, width: 32 }, dayName: { fontFamily: 'Georgia, serif', color: '#c5d0cc', fontSize: 21, letterSpacing: 1, flex: 1 }, activeDayName: { color: '#fff9ed' }, dayArrow: { color: '#e3c783', fontSize: 17, marginRight: 10 },
  locationsMenuArrow: { fontSize: 25, transform: [{ rotate: '0deg' }] },
  locationsMenuArrowOpen: { transform: [{ rotate: '90deg' }] },
  locationMenuList: { borderLeftWidth: 2, borderLeftColor: '#e3c783', marginLeft: 15, paddingLeft: 13 },
  locationMenuLink: { minHeight: 44, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#34564e', paddingLeft: 4 },
  activeLocationMenuLink: { backgroundColor: '#21483f' },
  locationMenuName: { flex: 1, fontFamily: 'DM Sans', color: '#c5d0cc', fontSize: 12, lineHeight: 17, fontWeight: '700' },
  activeLocationMenuName: { color: '#fff9ed' },
};

