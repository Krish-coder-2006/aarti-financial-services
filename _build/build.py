"""Build the static site: wraps each page body in the shared head/header/footer.

Run from the repo root:  python3 _build/build.py
Edit page content in _build/pages/*.html and shared parts in _build/partials/*.html,
then run this script; it rewrites the .html files in the repo root plus sitemap.xml.
"""
import html, json, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
B = os.path.join(ROOT, '_build')
# shortcut: GitHub Pages address; change to the real domain (with trailing slash) when one is connected
BASE = 'https://krish-coder-2006.github.io/aarti-financial-services/'

MENU = [('mutual-funds.html', 'Mutual funds'), ('health-insurance.html', 'Health insurance'), ('term-insurance.html', 'Term insurance'),
        ('calculators.html', 'Calculators'), ('learn.html', 'Learn'), ('about.html', 'About')]

PAGES = [
    dict(file='index.html', title='AARTI Financial Services | Mutual Funds, SIP & Insurance in Ahmedabad',
         desc='Mutual funds, SIPs, health and term insurance for families in Ahmedabad and across India. AMFI Registered Mutual Fund Distributor and NJ Wealth Partner.',
         scripts=[], crumb=None, priority='1.0', alt='gu.html'),
    dict(file='gu.html', lang='gu', title='આરતી ફાઇનાન્શિયલ સર્વિસીસ | મ્યુચ્યુઅલ ફંડ, SIP અને વીમો, અમદાવાદ',
         desc='અમદાવાદ અને સમગ્ર ભારતના પરિવારો માટે મ્યુચ્યુઅલ ફંડ, SIP, હેલ્થ અને ટર્મ ઇન્શ્યોરન્સ. AMFI રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર અને NJ Wealth પાર્ટનર.',
         scripts=[], crumb='ગુજરાતી', priority='0.9', alt='index.html'),
    dict(file='mutual-funds.html', title='Mutual Fund Distributor in Ahmedabad | SIP & Mutual Funds | AARTI',
         desc='Start a SIP or invest a lumpsum with an AMFI Registered Mutual Fund Distributor in Ahmedabad. How funds work, fund types, risk levels and costs, explained simply.',
         scripts=[], crumb='Mutual funds', priority='0.9'),
    dict(file='health-insurance.html', title='Health Insurance in Ahmedabad | Family Health Cover | AARTI',
         desc='Choose the right family health insurance: sum insured, room rent limits, waiting periods, co-pay and claim support from AARTI Financial Services, Ahmedabad.',
         scripts=[], crumb='Health insurance', priority='0.9'),
    dict(file='term-insurance.html', title='Term Insurance & Life Cover in Ahmedabad | AARTI Financial Services',
         desc='How much term insurance do you need? Estimate your life cover, compare term, savings and ULIP plans, and get claim support from AARTI in Ahmedabad.',
         scripts=['calculators.js'], crumb='Term insurance', priority='0.9'),
    dict(file='calculators.html', title='SIP Calculator, Goal, Retirement & Term Cover Calculators | AARTI',
         desc='Free SIP, step-up SIP, lumpsum, goal, retirement, emergency fund and term cover calculators in Indian rupees, with charts. Illustrative estimates.',
         scripts=['calculators.js'], crumb='Calculators', priority='0.9'),
    dict(file='learn.html', title='Money Myths & Mutual Fund Glossary | AARTI Financial Services',
         desc='Common money myths answered and a plain-language glossary of mutual fund and insurance terms: NAV, expense ratio, exit load, riskometer, co-pay and more.',
         scripts=[], crumb='Learn', priority='0.7'),
    dict(file='about.html', title='About AARTI Financial Services | Founder Kush Thakkar, Ahmedabad',
         desc='AARTI Financial Services, Gota, Ahmedabad: founder Kush Thakkar, our approach, registrations and how we work with 500+ families across India.',
         scripts=[], crumb='About', priority='0.7'),
    dict(file='contact.html', title='Contact AARTI Financial Services | Gota, Ahmedabad | Book a Meeting',
         desc='Book a meeting with AARTI Financial Services at our office in Gota, Ahmedabad, or by phone, video call or WhatsApp from anywhere in India.',
         scripts=['contact.js'], crumb='Contact', priority='0.8'),
    dict(file='grievance.html', title='Grievance Redressal | AARTI Financial Services',
         desc='How to raise a complaint with AARTI Financial Services and escalate it to the fund house, SEBI SCORES, SMART ODR, IRDAI Bima Bharosa or the Insurance Ombudsman.',
         scripts=[], crumb='Grievance redressal', priority='0.4'),
    dict(file='privacy.html', title='Privacy Policy | AARTI Financial Services',
         desc='What information AARTI Financial Services collects, how it is used and protected, and how to contact us about your data.',
         scripts=[], crumb='Privacy policy', priority='0.3'),
    dict(file='disclaimer.html', title='Disclaimer | AARTI Financial Services',
         desc='Regulatory disclaimers for AARTI Financial Services: mutual fund distribution, insurance, calculators and website information.',
         scripts=[], crumb='Disclaimer', priority='0.3'),
    dict(file='404.html', title='Page not found | AARTI Financial Services',
         desc='This page could not be found.', scripts=[], crumb=None, noindex=True),
]

UI = {
    'en': dict(util_left='AMFI Registered Mutual Fund Distributor, ARN-[XXXXXX]. NJ Wealth Partner.', cta='Book a meeting',
               lang_href='gu.html', lang_code='gu', lang_label='ગુજરાતી', home='Home', locale='en_IN'),
    'gu': dict(util_left='AMFI રજિસ્ટર્ડ મ્યુચ્યુઅલ ફંડ ડિસ્ટ્રિબ્યુટર, ARN-[XXXXXX]. NJ Wealth પાર્ટનર.', cta='મીટિંગ બુક કરો',
               lang_href='index.html', lang_code='en', lang_label='English', home='હોમ', locale='gu_IN'),
}

ORG = {
    '@type': ['FinancialService', 'InsuranceAgency'], '@id': BASE + '#org', 'name': 'AARTI Financial Services', 'url': BASE,
    'logo': BASE + 'images/aarti-logo.png', 'image': BASE + 'images/og-image.jpg',
    'description': 'AMFI Registered Mutual Fund Distributor and NJ Wealth Partner offering mutual funds, SIPs, health insurance and life insurance to families across India.',
    'telephone': '+91-95121-20009',
    'address': {'@type': 'PostalAddress', 'streetAddress': 'B-1007, Ganesh Glory 11, near S.G. Highway, Jagatpur, Gota',
                'addressLocality': 'Ahmedabad', 'addressRegion': 'Gujarat', 'addressCountry': 'IN'},
    'areaServed': {'@type': 'Country', 'name': 'India'},
    'founder': {'@type': 'Person', 'name': 'Kush Thakkar', 'jobTitle': 'Founder'},
    'sameAs': ['https://www.instagram.com/aarti_financial_services/'],
    'knowsAbout': ['Mutual funds', 'Systematic Investment Plan', 'Health insurance', 'Term insurance', 'Retirement planning'],
}


def read(*p):
    return open(os.path.join(B, *p), encoding='utf-8').read()


def strip_tags(s):
    return html.unescape(re.sub(r'<[^>]+>', '', s)).strip()


def jsonld(page, body):
    graph = [ORG]
    url = BASE + ('' if page['file'] == 'index.html' else page['file'])
    graph.append({'@type': 'WebPage', 'url': url, 'name': page['title'], 'description': page['desc'],
                  'isPartOf': {'@type': 'WebSite', 'name': 'AARTI Financial Services', 'url': BASE},
                  'publisher': {'@id': BASE + '#org'}, 'inLanguage': 'gu-IN' if page.get('lang') == 'gu' else 'en-IN'})
    if page.get('crumb'):
        graph.append({'@type': 'BreadcrumbList', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': BASE},
            {'@type': 'ListItem', 'position': 2, 'name': page['crumb'], 'item': url}]})
    faqs = re.findall(r'<details[^>]*>\s*<summary>(.*?)</summary>\s*(.*?)</details>', body, re.S)
    if faqs:
        graph.append({'@type': 'FAQPage', 'mainEntity': [
            {'@type': 'Question', 'name': strip_tags(q), 'acceptedAnswer': {'@type': 'Answer', 'text': strip_tags(a)}} for q, a in faqs]})
    return json.dumps({'@context': 'https://schema.org', '@graph': graph}, ensure_ascii=False).replace('</', '<\\/')


def build():
    head, header, footer = read('partials', 'head.html'), read('partials', 'header.html'), read('partials', 'footer.html')
    for page in PAGES:
        body = read('pages', page['file'])
        ui = UI[page.get('lang', 'en')]
        menu = '\n        '.join(
            f'<a href="{f}"' + (' aria-current="page"' if f == page['file'] else '') + f'>{label}</a>' for f, label in MENU)
        url = BASE + ('' if page['file'] == 'index.html' else page['file'])
        crumb = ''
        if page.get('crumb'):
            crumb = f'<nav class="crumbs" aria-label="Breadcrumb"><a href="index.html">{ui["home"]}</a><span aria-hidden="true">/</span><span aria-current="page">{page["crumb"]}</span></nav>'
        alternates = ''
        if page.get('alt'):
            pair = {page['file']: page.get('lang', 'en'), page['alt']: 'en' if page.get('lang') == 'gu' else 'gu'}
            alternates = '\n'.join(f'  <link rel="alternate" hreflang="{l}" href="{BASE + ("" if f == "index.html" else f)}">' for f, l in pair.items())
            alternates += f'\n  <link rel="alternate" hreflang="x-default" href="{BASE}">'
        out = head.format(title=html.escape(page['title']), desc=html.escape(page['desc']), url=url, base=BASE,
                          robots='noindex, follow' if page.get('noindex') else 'index, follow', lang=page.get('lang', 'en'),
                          locale=ui['locale'], alternates=alternates,
                          jsonld=jsonld(page, body), bodyclass=page.get('body_class', 'inner'))
        hdr = header.replace('{menu}', menu)
        for k in ('util_left', 'cta', 'lang_href', 'lang_code', 'lang_label'):
            hdr = hdr.replace('{' + k + '}', ui[k])
        out += hdr
        out += '\n  <main id="main">\n' + body.replace('{crumbs}', crumb) + '\n  </main>\n\n'
        out += footer.replace('{scripts}', '\n'.join(f'  <script src="{s}" defer></script>' for s in page['scripts']))
        open(os.path.join(ROOT, page['file']), 'w', encoding='utf-8').write(out)
        print('built', page['file'])

    urls = ''.join(
        f'  <url><loc>{BASE + ("" if p["file"] == "index.html" else p["file"])}</loc><priority>{p["priority"]}</priority></url>\n'
        for p in PAGES if not p.get('noindex'))
    open(os.path.join(ROOT, 'sitemap.xml'), 'w').write(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls + '</urlset>\n')
    open(os.path.join(ROOT, 'robots.txt'), 'w').write(f'User-agent: *\nAllow: /\n\nSitemap: {BASE}sitemap.xml\n')
    print('built sitemap.xml, robots.txt')


if __name__ == '__main__':
    build()
