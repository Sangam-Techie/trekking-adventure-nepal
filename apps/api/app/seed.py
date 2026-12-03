import asyncio
import logging
from decimal import Decimal

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.database import async_session_factory
from app.core.security import get_password_hash
from app.models.admin_user import AdminUser
from app.models.day_itinerary import DayItinerary
from app.models.enums import AdminRole, PermitDemographic, RouteDifficulty, RouteStatus
from app.models.permit import Permit, trek_route_permit
from app.models.pricing_tier import PricingTier
from app.models.transport_option import TransportOption
from app.models.trek_route import TrekRoute

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger("seed")

# Routes data directly from docs/seed-content.md
ROUTES_DATA = [
    {
        "slug": "annapurna-base-camp",
        "title": "Annapurna Base Camp Trek",
        "summary": "A trek into the Annapurna Sanctuary, a high-altitude glacial basin ringed by Annapurna I, Machhapuchhre, and Hiunchuli.",
        "description_md": "The Annapurna Base Camp (ABC) trek is one of the world's most iconic mountain journeys, leading directly into the heart of the Annapurna Sanctuary at 4,130m. Starting from Pokhara, the route passes through terraced farmland, Gurung villages, and dense rhododendron forests before ascending through the Modi Khola gorge into a natural amphitheater of 7,000m and 8,000m peaks.",
        "difficulty": RouteDifficulty.moderate_strenuous,
        "duration_days_min": 6,
        "duration_days_max": 8,
        "max_altitude_m": 4130,
        "trailhead_access": "Nayapul / Kimche / Jhinu Danda",
        "price_usd_min": Decimal("350.00"),
        "price_usd_max": Decimal("650.00"),
        "hero_image_url": "/images/treks/annapurna-base-camp.jpg",
        "status": RouteStatus.published,
        "seo_title": "Annapurna Base Camp Trek | Trekking Adventure Nepal",
        "seo_description": "Trek to the Annapurna Sanctuary (4,130m) from Pokhara with experienced local guides. Transparent group pricing, permits included, and daily departures.",
        "itineraries": [
            {
                "day_number": 1,
                "title": "Drive Pokhara to Kimche, Trek to Ghandruk",
                "description_md": "Scenic 3-hour drive by private vehicle to Kimche followed by a gradual stone-stair ascent into the traditional stone village of Ghandruk.",
                "elevation_m": 1940,
            },
            {
                "day_number": 2,
                "title": "Ghandruk to Chhomrong",
                "description_md": "Descend to Kimrong Khola and climb through terraced hillsides up to Chhomrong village overlooking Machhapuchhre.",
                "elevation_m": 2170,
            },
            {
                "day_number": 3,
                "title": "Chhomrong to Dovan",
                "description_md": "Drop steeply to Chhomrong Khola, ascending into bamboo and rhododendron canopy through Sinuwa to Dovan.",
                "elevation_m": 2600,
            },
            {
                "day_number": 4,
                "title": "Dovan to Deurali",
                "description_md": "Gradual high valley walk passing the sacred Hinko Cave and emerging into the sub-alpine valley.",
                "elevation_m": 3200,
            },
            {
                "day_number": 5,
                "title": "Deurali to Machhapuchhre Base Camp (MBC) to ABC",
                "description_md": "Enter the Annapurna Sanctuary between Hiunchuli and Machhapuchhre, arriving at ABC for sunset over Annapurna I.",
                "elevation_m": 4130,
            },
            {
                "day_number": 6,
                "title": "ABC Sunrise & Descent to Bamboo",
                "description_md": "Dawn panorama over the entire Annapurna South face, followed by descent back through the bamboo zone.",
                "elevation_m": 2310,
            },
            {
                "day_number": 7,
                "title": "Bamboo to Jhinu Danda Natural Hot Springs",
                "description_md": "Climb out of the gorge to Chhomrong and descend to Jhinu Danda for evening hot springs by the river.",
                "elevation_m": 1780,
            },
            {
                "day_number": 8,
                "title": "Jhinu Danda to Siwai, Drive to Pokhara",
                "description_md": "Cross the suspension bridge, walk to the jeep trailhead, and drive back to Lakeside Pokhara.",
                "elevation_m": 822,
            },
        ],
        "pricing_tiers": [
            {
                "group_size_min": 1,
                "group_size_max": 1,
                "price_usd_min": Decimal("550.00"),
                "price_usd_max": Decimal("650.00"),
            },
            {
                "group_size_min": 2,
                "group_size_max": 2,
                "price_usd_min": Decimal("450.00"),
                "price_usd_max": Decimal("550.00"),
            },
            {
                "group_size_min": 3,
                "group_size_max": 6,
                "price_usd_min": Decimal("375.00"),
                "price_usd_max": Decimal("490.00"),
            },
            {
                "group_size_min": 7,
                "group_size_max": 10,
                "price_usd_min": Decimal("375.00"),
                "price_usd_max": Decimal("450.00"),
            },
            {
                "group_size_min": 11,
                "group_size_max": None,
                "price_usd_min": Decimal("350.00"),
                "price_usd_max": Decimal("400.00"),
            },
        ],
    },
    {
        "slug": "annapurna-circuit",
        "title": "Annapurna Circuit Trek",
        "summary": "Crosses the high Thorong La Pass via the Marshyangdi and Kali Gandaki valleys, taking in Manang culture and the Muktinath pilgrimage site.",
        "description_md": "The Annapurna Circuit is legendary for its geographical and cultural diversity. Traversing from subtropical jungle and Buddhist Tibetan-influenced villages in Manang, over the 5,416m Thorong La pass, and descending into the arid Mustang rain-shadow.",
        "difficulty": RouteDifficulty.strenuous,
        "duration_days_min": 8,
        "duration_days_max": 9,
        "max_altitude_m": 5416,
        "trailhead_access": "Besisahar / Chame",
        "price_usd_min": Decimal("449.00"),
        "price_usd_max": Decimal("950.00"),
        "hero_image_url": "/images/treks/annapurna-circuit.jpg",
        "status": RouteStatus.published,
        "seo_title": "Annapurna Circuit Trek & Thorong La Pass | Pokhara Trekking",
        "seo_description": "Cross Thorong La Pass (5,416m) on the Annapurna Circuit. Experienced Sherpa guides, high altitude safety protocols, and transparent pricing.",
        "itineraries": [
            {
                "day_number": 1,
                "title": "Drive Pokhara to Besisahar & Chame",
                "description_md": "Drive through the Marshyangdi river valley into pine forests and apple orchards in Chame.",
                "elevation_m": 2670,
            },
            {
                "day_number": 2,
                "title": "Chame to Pisang",
                "description_md": "Trek past the dramatic Paungda Danda curved rock face into upper Pisang with views of Annapurna II.",
                "elevation_m": 3200,
            },
            {
                "day_number": 3,
                "title": "Pisang to Manang via Upper Route (Ghyaru)",
                "description_md": "High ridge trail through Ghyaru and Ngawal with uninterrupted vistas of Annapurna IV and III.",
                "elevation_m": 3540,
            },
            {
                "day_number": 4,
                "title": "Acclimatization Day in Manang",
                "description_md": "Day hike to Gangapurna glacial lake or Chongkor viewpoint; explore Buddhist monasteries.",
                "elevation_m": 3540,
            },
            {
                "day_number": 5,
                "title": "Manang to Yak Kharka",
                "description_md": "Ascend steadily through alpine meadows and juniper scrub, watching for blue sheep and yaks.",
                "elevation_m": 4050,
            },
            {
                "day_number": 6,
                "title": "Yak Kharka to Thorong Phedi / High Camp",
                "description_md": "Short, deliberate climb to the base of the pass; rest early for pre-dawn push.",
                "elevation_m": 4850,
            },
            {
                "day_number": 7,
                "title": "Cross Thorong La Pass (5,416m) to Muktinath",
                "description_md": "Early start under prayer flags to summit Thorong La at sunrise, then long descent to sacred Muktinath.",
                "elevation_m": 5416,
            },
            {
                "day_number": 8,
                "title": "Muktinath to Jomsom & Return to Pokhara",
                "description_md": "Trek down the Kali Gandaki valley floor to Jomsom; flight or scenic drive back to Pokhara.",
                "elevation_m": 822,
            },
        ],
        "pricing_tiers": [
            {
                "group_size_min": 1,
                "group_size_max": 1,
                "price_usd_min": Decimal("749.00"),
                "price_usd_max": Decimal("950.00"),
            },
            {
                "group_size_min": 2,
                "group_size_max": 2,
                "price_usd_min": Decimal("549.00"),
                "price_usd_max": Decimal("890.00"),
            },
            {
                "group_size_min": 3,
                "group_size_max": 6,
                "price_usd_min": Decimal("499.00"),
                "price_usd_max": Decimal("850.00"),
            },
            {
                "group_size_min": 7,
                "group_size_max": 10,
                "price_usd_min": Decimal("449.00"),
                "price_usd_max": Decimal("750.00"),
            },
            {
                "group_size_min": 11,
                "group_size_max": None,
                "price_usd_min": Decimal("449.00"),
                "price_usd_max": Decimal("650.00"),
            },
        ],
    },
    {
        "slug": "mardi-himal",
        "title": "Mardi Himal Trek",
        "summary": "A narrow ridge route running directly beneath Machhapuchhre — rapid elevation gain, panoramic views, lighter crowds than the main routes.",
        "description_md": "A hidden gem along the ridge east of Modi Khola. The trail climbs rapidly through enchanting rhododendron moss forests before breaking out onto an open ridgeline directly under Machhapuchhre (Fishtail).",
        "difficulty": RouteDifficulty.moderate,
        "duration_days_min": 4,
        "duration_days_max": 5,
        "max_altitude_m": 4500,
        "trailhead_access": "Kande / Phedi",
        "price_usd_min": Decimal("399.00"),
        "price_usd_max": Decimal("750.00"),
        "hero_image_url": "/images/treks/mardi-himal.jpg",
        "status": RouteStatus.published,
        "seo_title": "Mardi Himal Ridge Trek | 4-5 Days from Pokhara",
        "seo_description": "Trek the dramatic ridgeline beneath Machhapuchhre (4,500m). Pristine teahouses, lighter crowds, and fast access from Pokhara.",
        "itineraries": [
            {
                "day_number": 1,
                "title": "Drive to Kande, Trek to Forest Camp (Kokar)",
                "description_md": "Scenic drive to Kande, ascending past Australian Camp and Deurali into ancient moss-draped forest.",
                "elevation_m": 2550,
            },
            {
                "day_number": 2,
                "title": "Forest Camp to Low Camp & High Camp",
                "description_md": "Climb the ridge past Low Camp, transitioning from mossy woods to alpine meadows at High Camp.",
                "elevation_m": 3580,
            },
            {
                "day_number": 3,
                "title": "Mardi Himal Base Camp / Viewpoint & Badal Danda",
                "description_md": "Dawn hike along the narrow ridge to Mardi Himal Viewpoint (4,200m) and Base Camp (4,500m), descending to Badal Danda.",
                "elevation_m": 4500,
            },
            {
                "day_number": 4,
                "title": "Badal Danda to Siding Village & Drive to Pokhara",
                "description_md": "Descent through traditional villages to Siding and 2.5-hour jeep ride back to Pokhara.",
                "elevation_m": 822,
            },
        ],
        "pricing_tiers": [
            {
                "group_size_min": 1,
                "group_size_max": 1,
                "price_usd_min": Decimal("650.00"),
                "price_usd_max": Decimal("750.00"),
            },
            {
                "group_size_min": 2,
                "group_size_max": 2,
                "price_usd_min": Decimal("515.00"),
                "price_usd_max": Decimal("550.00"),
            },
            {
                "group_size_min": 3,
                "group_size_max": 6,
                "price_usd_min": Decimal("460.00"),
                "price_usd_max": Decimal("500.00"),
            },
            {
                "group_size_min": 7,
                "group_size_max": 10,
                "price_usd_min": Decimal("425.00"),
                "price_usd_max": Decimal("460.00"),
            },
            {
                "group_size_min": 11,
                "group_size_max": None,
                "price_usd_min": Decimal("399.00"),
                "price_usd_max": Decimal("435.00"),
            },
        ],
    },
    {
        "slug": "khopra-danda",
        "title": "Khopra Danda & Khayer Lake Trek",
        "summary": "A quieter loop west of Ghandruk with community-run teahouses, 360-degree Dhaulagiri views, and a high-altitude side trip to Khayer Lake.",
        "description_md": "Khopra Danda offers an exceptional off-the-beaten-path perspective of Dhaulagiri (8,167m) and Annapurna South. Run by local village communities, this trek features pristine teahouses and an optional pilgrimage excursion to high sacred Khayer Lake (4,660m).",
        "difficulty": RouteDifficulty.moderate_strenuous,
        "duration_days_min": 6,
        "duration_days_max": 7,
        "max_altitude_m": 4660,
        "trailhead_access": "Kimche / Ghandruk",
        "price_usd_min": Decimal("425.00"),
        "price_usd_max": Decimal("750.00"),
        "hero_image_url": "/images/treks/khopra-danda.jpg",
        "status": RouteStatus.published,
        "seo_title": "Khopra Danda & Khayer Lake Trek | Community Eco-Trek",
        "seo_description": "Unrivaled views of Dhaulagiri and Annapurna South from Khopra Ridge (3,660m) with day hike to sacred Khayer Lake (4,660m).",
        "itineraries": [
            {
                "day_number": 1,
                "title": "Drive Pokhara to Kimche, Trek to Tadapani",
                "description_md": "Trailhead drop at Kimche, ascending through Gurung settlements into rhododendron forests of Tadapani.",
                "elevation_m": 2630,
            },
            {
                "day_number": 2,
                "title": "Tadapani to Dobato (Muldai Viewpoint)",
                "description_md": "Leave the main trail toward Dobato; catch golden sunset or early sunrise from Muldai Peak (3,637m).",
                "elevation_m": 3420,
            },
            {
                "day_number": 3,
                "title": "Dobato to Chistibung",
                "description_md": "Follow quiet pastures down to a small stream before climbing through pastures to lower Chistibung.",
                "elevation_m": 3000,
            },
            {
                "day_number": 4,
                "title": "Chistibung to Khopra Danda Ridge",
                "description_md": "Ascend above treeline onto the spectacular Khopra ridge directly opposite the massive Dhaulagiri icefall.",
                "elevation_m": 3660,
            },
            {
                "day_number": 5,
                "title": "Day Excursion to Sacred Khayer Lake",
                "description_md": "High mountain pilgrimage hike up to sacred turquoise alpine lake (4,660m) ringed by cliffs.",
                "elevation_m": 4660,
            },
            {
                "day_number": 6,
                "title": "Khopra Danda to Swanta Village",
                "description_md": "Descend down the ridge into the terraced valley of Swanta and its community cheese factory.",
                "elevation_m": 2210,
            },
            {
                "day_number": 7,
                "title": "Swanta to Mohare / Ulleri & Drive to Pokhara",
                "description_md": "Hike to the roadhead and transfer by 4WD jeep back to Pokhara.",
                "elevation_m": 822,
            },
        ],
        "pricing_tiers": [
            {
                "group_size_min": 1,
                "group_size_max": 1,
                "price_usd_min": Decimal("720.00"),
                "price_usd_max": Decimal("750.00"),
            },
            {
                "group_size_min": 2,
                "group_size_max": 2,
                "price_usd_min": Decimal("515.00"),
                "price_usd_max": Decimal("650.00"),
            },
            {
                "group_size_min": 3,
                "group_size_max": 6,
                "price_usd_min": Decimal("480.00"),
                "price_usd_max": Decimal("600.00"),
            },
            {
                "group_size_min": 7,
                "group_size_max": 10,
                "price_usd_min": Decimal("425.00"),
                "price_usd_max": Decimal("575.00"),
            },
            {
                "group_size_min": 11,
                "group_size_max": None,
                "price_usd_min": Decimal("425.00"),
                "price_usd_max": Decimal("550.00"),
            },
        ],
    },
    {
        "slug": "mohare-danda",
        "title": "Mohare Danda Eco-Community Trek",
        "summary": "A sustainable ridge route between the Kali Gandaki and Modi rivers, staying in community-owned eco-lodges and homestays that fund local schools.",
        "description_md": "Pioneered by social activist Mahabir Pun, the Mohare Danda trek is a sustainable eco-community initiative. Lodges are run collectively by villagers, with revenues supporting rural education and local internet connectivity.",
        "difficulty": RouteDifficulty.easy_moderate,
        "duration_days_min": 4,
        "duration_days_max": 5,
        "max_altitude_m": 3300,
        "trailhead_access": "Galeshwor / Beni",
        "price_usd_min": Decimal("275.00"),
        "price_usd_max": Decimal("500.00"),
        "hero_image_url": "/images/treks/mohare-danda.jpg",
        "status": RouteStatus.published,
        "seo_title": "Mohare Danda Eco-Community Trek | Pokhara Sustainable Travel",
        "seo_description": "Support local village schools on the Mohare Danda Community Trek (3,300m). Outstanding sunrise views of Annapurna and Dhaulagiri.",
        "itineraries": [
            {
                "day_number": 1,
                "title": "Drive Pokhara to Galeshwor, Trek to Banskharka",
                "description_md": "Drive past Beni to Galeshwor temple, cross the Kali Gandaki and hike up to Banskharka orange orchards.",
                "elevation_m": 1526,
            },
            {
                "day_number": 2,
                "title": "Banskharka to Nangi Community Village",
                "description_md": "Walk through oak and rhododendron forest to Nangi village, center of community paper-making and schools.",
                "elevation_m": 2300,
            },
            {
                "day_number": 3,
                "title": "Nangi to Mohare Danda Summit Lodge",
                "description_md": "Climb up through peaceful forest to the panoramic Mohare ridge lodge overlooking Dhaulagiri and Machhapuchhre.",
                "elevation_m": 3300,
            },
            {
                "day_number": 4,
                "title": "Mohare Danda Sunrise, Trek to Tikot & Drive to Pokhara",
                "description_md": "Spectacular sunrise over 30 Himalayan peaks, descent to Magar village of Tikot, and return drive to Pokhara.",
                "elevation_m": 822,
            },
        ],
        "pricing_tiers": [
            {
                "group_size_min": 1,
                "group_size_max": 1,
                "price_usd_min": Decimal("450.00"),
                "price_usd_max": Decimal("500.00"),
            },
            {
                "group_size_min": 2,
                "group_size_max": 2,
                "price_usd_min": Decimal("380.00"),
                "price_usd_max": Decimal("420.00"),
            },
            {
                "group_size_min": 3,
                "group_size_max": 6,
                "price_usd_min": Decimal("320.00"),
                "price_usd_max": Decimal("360.00"),
            },
            {
                "group_size_min": 7,
                "group_size_max": 10,
                "price_usd_min": Decimal("295.00"),
                "price_usd_max": Decimal("330.00"),
            },
            {
                "group_size_min": 11,
                "group_size_max": None,
                "price_usd_min": Decimal("275.00"),
                "price_usd_max": Decimal("300.00"),
            },
        ],
    },
    {
        "slug": "ghorepani-poon-hill",
        "title": "Ghorepani Poon Hill Trek",
        "summary": "The classic short circuit to a famous sunrise viewpoint over Dhaulagiri and Annapurna — ideal for first-time trekkers or limited time.",
        "description_md": "The Poon Hill circuit is the classic introductory trek in Nepal. Well-maintained stone paths lead through vibrant rhododendron woodlands and Magar/Gurung heritage settlements to Poon Hill (3,210m).",
        "difficulty": RouteDifficulty.easy_moderate,
        "duration_days_min": 3,
        "duration_days_max": 4,
        "max_altitude_m": 3210,
        "trailhead_access": "Nayapul / Ulleri",
        "price_usd_min": Decimal("195.00"),
        "price_usd_max": Decimal("400.00"),
        "hero_image_url": "/images/treks/ghorepani-poon-hill.jpg",
        "status": RouteStatus.published,
        "seo_title": "Ghorepani Poon Hill Sunrise Trek | 3-4 Days from Pokhara",
        "seo_description": "Experience sunrise over the Annapurna and Dhaulagiri ranges from Poon Hill (3,210m). The perfect short Nepal trek for beginners and families.",
        "itineraries": [
            {
                "day_number": 1,
                "title": "Drive Pokhara to Nayapul / Tikhedhunga, Trek to Ulleri",
                "description_md": "Drive past Birethanti, climb the stone steps of Ulleri village overlooking terraced fields.",
                "elevation_m": 2020,
            },
            {
                "day_number": 2,
                "title": "Ulleri to Ghorepani",
                "description_md": "Gentle hike through blooming rhododendron forests and running streams to Ghorepani pass.",
                "elevation_m": 2860,
            },
            {
                "day_number": 3,
                "title": "Poon Hill Sunrise, Trek to Ghandruk",
                "description_md": "Pre-dawn 45-minute hike up Poon Hill (3,210m) for panoramic sunrise, then trek across Deurali ridge to Ghandruk.",
                "elevation_m": 1940,
            },
            {
                "day_number": 4,
                "title": "Ghandruk Exploration, Walk to Kimche & Drive to Pokhara",
                "description_md": "Morning cultural visit at Ghandruk Gurung museum, gentle walk to roadhead, and drive to Pokhara.",
                "elevation_m": 822,
            },
        ],
        "pricing_tiers": [
            {
                "group_size_min": 1,
                "group_size_max": 1,
                "price_usd_min": Decimal("360.00"),
                "price_usd_max": Decimal("400.00"),
            },
            {
                "group_size_min": 2,
                "group_size_max": 2,
                "price_usd_min": Decimal("299.00"),
                "price_usd_max": Decimal("330.00"),
            },
            {
                "group_size_min": 3,
                "group_size_max": 6,
                "price_usd_min": Decimal("250.00"),
                "price_usd_max": Decimal("280.00"),
            },
            {
                "group_size_min": 7,
                "group_size_max": 10,
                "price_usd_min": Decimal("220.00"),
                "price_usd_max": Decimal("250.00"),
            },
            {
                "group_size_min": 11,
                "group_size_max": None,
                "price_usd_min": Decimal("195.00"),
                "price_usd_max": Decimal("220.00"),
            },
        ],
    },
]

PERMITS_DATA = [
    {
        "name": "ACAP (Annapurna Conservation Area Permit)",
        "demographic": PermitDemographic.non_saarc,
        "cost_npr": Decimal("3000.00"),
        "cost_usd_min": Decimal("22.50"),
        "cost_usd_max": Decimal("25.00"),
        "issuing_authority": "NTNC / NTB counters (Pokhara or Kathmandu), or via a registered agency's portal",
        "notes": "Mandatory for all Annapurna region treks.",
        "applies_to_all_routes": True,
    },
    {
        "name": "ACAP (Annapurna Conservation Area Permit)",
        "demographic": PermitDemographic.saarc,
        "cost_npr": Decimal("1000.00"),
        "cost_usd_min": Decimal("7.50"),
        "cost_usd_max": Decimal("8.00"),
        "issuing_authority": "NTNC / NTB counters (Pokhara or Kathmandu)",
        "notes": "Discounted rate for SAARC nation passport holders.",
        "applies_to_all_routes": True,
    },
    {
        "name": "ACAP (Annapurna Conservation Area Permit)",
        "demographic": PermitDemographic.child_under_10,
        "cost_npr": Decimal("0.00"),
        "cost_usd_min": Decimal("0.00"),
        "cost_usd_max": Decimal("0.00"),
        "issuing_authority": "Verified via passport copy at the permit counter",
        "notes": "Free for children under 10 years of age.",
        "applies_to_all_routes": True,
    },
    {
        "name": "e-TIMS Registration",
        "demographic": PermitDemographic.non_saarc,
        "cost_npr": Decimal("2000.00"),
        "cost_usd_min": Decimal("15.00"),
        "cost_usd_max": Decimal("15.00"),
        "issuing_authority": "Strictly via a government-registered, TAAN-affiliated trekking agency",
        "notes": "Requires licensed trekking guide per NTB/TAAN regulations.",
        "applies_to_all_routes": True,
    },
    {
        "name": "e-TIMS Registration",
        "demographic": PermitDemographic.saarc,
        "cost_npr": Decimal("1000.00"),
        "cost_usd_min": Decimal("7.50"),
        "cost_usd_max": Decimal("8.00"),
        "issuing_authority": "Strictly via a government-registered, TAAN-affiliated trekking agency",
        "notes": "Reduced rate for SAARC citizens.",
        "applies_to_all_routes": True,
    },
    {
        "name": "RAP – Nar Phu Valley (Oct–Nov)",
        "demographic": PermitDemographic.non_saarc,
        "cost_npr": None,
        "cost_usd_min": Decimal("90.00"),
        "cost_usd_max": Decimal("90.00"),
        "issuing_authority": "Department of Immigration, via licensed agency",
        "notes": "Per person, per week. Not required for the six standard routes above.",
        "applies_to_all_routes": False,
    },
    {
        "name": "RAP – Nar Phu Valley (Dec–Sep)",
        "demographic": PermitDemographic.non_saarc,
        "cost_npr": None,
        "cost_usd_min": Decimal("75.00"),
        "cost_usd_max": Decimal("75.00"),
        "issuing_authority": "Department of Immigration, via licensed agency",
        "notes": "Per person, per week. Not required for the six standard routes above.",
        "applies_to_all_routes": False,
    },
]

TRANSPORT_DATA = [
    {
        "mode": "local_bus",
        "destination_label": "Pokhara to Nayapul / Birethanti",
        "pickup_location": "Baglung Bus Park",
        "duration_label": "1.5–2.0 hrs",
        "price_npr_min": Decimal("150.00"),
        "price_npr_max": Decimal("200.00"),
        "price_usd_min": Decimal("1.10"),
        "price_usd_max": Decimal("1.50"),
        "price_unit": "per_person",
    },
    {
        "mode": "local_bus",
        "destination_label": "Pokhara to Ghandruk / Kimche",
        "pickup_location": "Baglung Bus Park",
        "duration_label": "4.0–6.0 hrs",
        "price_npr_min": Decimal("500.00"),
        "price_npr_max": Decimal("1000.00"),
        "price_usd_min": Decimal("3.75"),
        "price_usd_max": Decimal("7.50"),
        "price_unit": "per_person",
    },
    {
        "mode": "local_bus",
        "destination_label": "Pokhara to Ulleri",
        "pickup_location": "Baglung Bus Park",
        "duration_label": "6.0–7.0 hrs",
        "price_npr_min": Decimal("700.00"),
        "price_npr_max": Decimal("1000.00"),
        "price_usd_min": Decimal("5.25"),
        "price_usd_max": Decimal("7.50"),
        "price_unit": "per_person",
    },
    {
        "mode": "shared_jeep",
        "destination_label": "Pokhara to Nayapul",
        "pickup_location": "Hari Chowk / Baglung Bus Park",
        "duration_label": "1.5 hrs",
        "price_npr_min": Decimal("600.00"),
        "price_npr_max": Decimal("1000.00"),
        "price_usd_min": Decimal("4.50"),
        "price_usd_max": Decimal("7.50"),
        "price_unit": "per_person",
    },
    {
        "mode": "shared_jeep",
        "destination_label": "Pokhara to Kimche / Ghandruk",
        "pickup_location": "Hari Chowk",
        "duration_label": "3.5–4.5 hrs",
        "price_npr_min": Decimal("500.00"),
        "price_npr_max": Decimal("1500.00"),
        "price_usd_min": Decimal("3.75"),
        "price_usd_max": Decimal("11.25"),
        "price_unit": "per_person",
    },
    {
        "mode": "shared_jeep",
        "destination_label": "Pokhara to Ulleri / Banthanti",
        "pickup_location": "Hari Chowk / Baglung Bus Park",
        "duration_label": "4.0–5.0 hrs",
        "price_npr_min": Decimal("1000.00"),
        "price_npr_max": Decimal("2500.00"),
        "price_usd_min": Decimal("7.50"),
        "price_usd_max": Decimal("18.75"),
        "price_unit": "per_person",
    },
    {
        "mode": "private_sedan",
        "destination_label": "Pokhara to Nayapul",
        "pickup_location": "Hotel pickup (Lakeside)",
        "duration_label": "1.0–1.5 hrs",
        "price_npr_min": Decimal("4000.00"),
        "price_npr_max": Decimal("6000.00"),
        "price_usd_min": Decimal("30.00"),
        "price_usd_max": Decimal("45.00"),
        "price_unit": "per_vehicle",
    },
    {
        "mode": "private_4wd",
        "destination_label": "Pokhara to Nayapul / Birethanti",
        "pickup_location": "Hotel pickup (Lakeside)",
        "duration_label": "1.0–1.5 hrs",
        "price_npr_min": Decimal("6000.00"),
        "price_npr_max": Decimal("8000.00"),
        "price_usd_min": Decimal("45.00"),
        "price_usd_max": Decimal("60.00"),
        "price_unit": "per_vehicle",
    },
    {
        "mode": "private_4wd",
        "destination_label": "Pokhara to Ghandruk / Kimche",
        "pickup_location": "Hotel pickup (Lakeside)",
        "duration_label": "3.0–4.0 hrs",
        "price_npr_min": Decimal("13000.00"),
        "price_npr_max": Decimal("16000.00"),
        "price_usd_min": Decimal("90.00"),
        "price_usd_max": Decimal("130.00"),
        "price_unit": "per_vehicle",
    },
    {
        "mode": "private_4wd",
        "destination_label": "Pokhara to Ulleri",
        "pickup_location": "Hotel pickup (Lakeside)",
        "duration_label": "3.0–4.0 hrs",
        "price_npr_min": Decimal("8500.00"),
        "price_npr_max": Decimal("12000.00"),
        "price_usd_min": Decimal("65.00"),
        "price_usd_max": Decimal("90.00"),
        "price_unit": "per_vehicle",
    },
    {
        "mode": "private_4wd",
        "destination_label": "Pokhara to Galeshwor (for Mohare Danda)",
        "pickup_location": "Hotel pickup (Lakeside)",
        "duration_label": "3.0–4.0 hrs",
        "price_npr_min": Decimal("17000.00"),
        "price_npr_max": Decimal("20000.00"),
        "price_usd_min": Decimal("125.00"),
        "price_usd_max": Decimal("150.00"),
        "price_unit": "per_vehicle",
    },
    {
        "mode": "private_4wd",
        "destination_label": "Pokhara to Besisahar (for the Annapurna Circuit)",
        "pickup_location": "Hotel pickup (Lakeside)",
        "duration_label": "4.0–5.0 hrs",
        "price_npr_min": Decimal("17000.00"),
        "price_npr_max": Decimal("20000.00"),
        "price_usd_min": Decimal("125.00"),
        "price_usd_max": Decimal("150.00"),
        "price_unit": "per_vehicle",
    },
]


async def seed_admin(db: AsyncSession) -> AdminUser:
    """Seed the initial admin user using SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD and admin@example.com."""
    emails_to_seed = [settings.SEED_ADMIN_EMAIL]
    if "admin@example.com" not in emails_to_seed:
        emails_to_seed.append("admin@example.com")

    primary_admin = None
    for email in emails_to_seed:
        stmt = select(AdminUser).where(AdminUser.email == email)
        existing = (await db.execute(stmt)).scalar_one_or_none()
        if not existing:
            logger.info(f"Creating seeded admin user: {email}")
            admin = AdminUser(
                email=email,
                hashed_password=get_password_hash(settings.SEED_ADMIN_PASSWORD),
                role=AdminRole.admin,
            )
            db.add(admin)
            await db.commit()
            await db.refresh(admin)
            if primary_admin is None:
                primary_admin = admin
        else:
            logger.info(f"Admin user already exists: {email}")
            if primary_admin is None:
                primary_admin = existing

    return primary_admin


async def seed_permits(db: AsyncSession) -> dict[str, list[Permit]]:
    """Seed permits and return a lookup map."""
    permit_map: dict[str, list[Permit]] = {}
    for p_data in PERMITS_DATA:
        stmt = select(Permit).where(
            Permit.name == p_data["name"],
            Permit.demographic == p_data["demographic"],
        )
        existing = (await db.execute(stmt)).scalar_one_or_none()
        if not existing:
            permit = Permit(
                name=p_data["name"],
                demographic=p_data["demographic"],
                cost_npr=p_data["cost_npr"],
                cost_usd_min=p_data["cost_usd_min"],
                cost_usd_max=p_data["cost_usd_max"],
                issuing_authority=p_data["issuing_authority"],
                notes=p_data.get("notes"),
            )
            db.add(permit)
            await db.flush()
            existing = permit
            logger.info(f"Created permit: {permit.name} ({permit.demographic})")

        permit_map.setdefault(p_data["name"], []).append(existing)

    await db.commit()
    return permit_map


async def seed_transport(db: AsyncSession) -> None:
    """Seed transport options."""
    for t_data in TRANSPORT_DATA:
        stmt = select(TransportOption).where(
            TransportOption.mode == t_data["mode"],
            TransportOption.destination_label == t_data["destination_label"],
            TransportOption.pickup_location == t_data["pickup_location"],
        )
        existing = (await db.execute(stmt)).scalar_one_or_none()
        if not existing:
            opt = TransportOption(**t_data)
            db.add(opt)
            logger.info(f"Created transport option: {opt.destination_label} ({opt.mode})")

    await db.commit()


async def seed_routes(db: AsyncSession, permit_map: dict[str, list[Permit]]) -> None:
    """Seed the 6 published routes, their itineraries, pricing tiers, and permit links."""
    # Retrieve universal permits (ACAP and e-TIMS)
    universal_permits: list[Permit] = []
    for name in ["ACAP (Annapurna Conservation Area Permit)", "e-TIMS Registration"]:
        if name in permit_map:
            universal_permits.extend(permit_map[name])

    for r_data in ROUTES_DATA:
        stmt = select(TrekRoute).where(TrekRoute.slug == r_data["slug"])
        existing = (await db.execute(stmt)).scalar_one_or_none()

        if not existing:
            route = TrekRoute(
                slug=r_data["slug"],
                title=r_data["title"],
                summary=r_data["summary"],
                description_md=r_data["description_md"],
                difficulty=r_data["difficulty"],
                duration_days_min=r_data["duration_days_min"],
                duration_days_max=r_data["duration_days_max"],
                max_altitude_m=r_data["max_altitude_m"],
                trailhead_access=r_data["trailhead_access"],
                price_usd_min=r_data["price_usd_min"],
                price_usd_max=r_data["price_usd_max"],
                hero_image_url=r_data["hero_image_url"],
                gallery_images=r_data.get("gallery_images", [r_data["hero_image_url"]]),
                status=r_data["status"],
                seo_title=r_data["seo_title"],
                seo_description=r_data["seo_description"],
            )
            db.add(route)
            await db.flush()

            # Add Day Itineraries
            for itin in r_data.get("itineraries", []):
                db.add(
                    DayItinerary(
                        trek_route_id=route.id,
                        day_number=itin["day_number"],
                        title=itin["title"],
                        description_md=itin["description_md"],
                        elevation_m=itin.get("elevation_m"),
                    )
                )

            # Add Pricing Tiers
            for pt in r_data.get("pricing_tiers", []):
                db.add(
                    PricingTier(
                        trek_route_id=route.id,
                        group_size_min=pt["group_size_min"],
                        group_size_max=pt["group_size_max"],
                        price_usd_min=pt["price_usd_min"],
                        price_usd_max=pt["price_usd_max"],
                    )
                )

            # Link Permits
            for p in universal_permits:
                await db.execute(
                    trek_route_permit.insert().values(
                        trek_route_id=route.id,
                        permit_id=p.id,
                    )
                )

            logger.info(f"Seeded route: {route.title} ({route.slug})")

    await db.commit()


async def run_seed() -> None:
    """Top-level entry point to seed the database."""
    async with async_session_factory() as db:
        logger.info("Seeding admin user...")
        await seed_admin(db)

        logger.info("Seeding permits...")
        permit_map = await seed_permits(db)

        logger.info("Seeding transport options...")
        await seed_transport(db)

        logger.info("Seeding routes, itineraries, and pricing tiers...")
        await seed_routes(db, permit_map)

        logger.info("Database seeding complete!")


if __name__ == "__main__":
    asyncio.run(run_seed())
