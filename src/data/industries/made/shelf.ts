/**
 * Lane 12. The businesses written ahead: one file of lines each (pack.ts says how they're read). `node scripts/check-shelf.mjs` looks at every line of them.
 * Another one: put its file into shelf/, and its name here.
 */
import ambulette from './shelf/ambulette';
import applianceRepair from './shelf/appliance-repair';
import architect from './shelf/architect';
import artClasses from './shelf/art-classes';
import bathrooms from './shelf/bathrooms';
import homeBuilder from './shelf/home-builder';
import kitchens from './shelf/kitchens';
import knifeSharpening from './shelf/knife-sharpening';
import ladiesClothing from './shelf/ladies-clothing';
import mensClothing from './shelf/mens-clothing';
import shoeStore from './shelf/shoe-store';
import bakery from './shelf/bakery';
import balloonsBooths from './shelf/balloons-booths';
import barber from './shelf/barber';
import bikes from './shelf/bikes';
import blinds from './shelf/blinds';
import bounceHouses from './shelf/bounce-houses';
import buildingSupplies from './shelf/building-supplies';
import businessLoans from './shelf/business-loans';
import camerasAlarms from './shelf/cameras-alarms';
import carLeasing from './shelf/car-leasing';
import carRental from './shelf/car-rental';
import carService from './shelf/car-service';
import carWash from './shelf/car-wash';
import cardProcessing from './shelf/card-processing';
import carpetCleaning from './shelf/carpet-cleaning';
import catering from './shelf/catering';
import childrensClothing from './shelf/childrens-clothing';
import chimneyVents from './shelf/chimney-vents';
import closetsCabinets from './shelf/closets-cabinets';
import countertops from './shelf/countertops';
import courier from './shelf/courier';
import dayCamp from './shelf/day-camp';
import dayCare from './shelf/day-care';
import dogGrooming from './shelf/dog-grooming';
import drivingSchool from './shelf/driving-school';
import dryCleaner from './shelf/dry-cleaner';
import drywallInsulation from './shelf/drywall-insulation';
import embroidery from './shelf/embroidery';
import energyBroker from './shelf/energy-broker';
import engraving from './shelf/engraving';
import eventPlanner from './shelf/event-planner';
import excavation from './shelf/excavation';
import fences from './shelf/fences';
import flooring from './shelf/flooring';
import flowers from './shelf/flowers';
import foodDistributor from './shelf/food-distributor';
import framing from './shelf/framing';
import fulfillment from './shelf/fulfillment';
import furniture from './shelf/furniture';
import garageDoors from './shelf/garage-doors';
import glassMirrors from './shelf/glass-mirrors';
import gownRental from './shelf/gown-rental';
import grantWriter from './shelf/grant-writer';
import grocery from './shelf/grocery';
import handyman from './shelf/handyman';
import hardwareStore from './shelf/hardware-store';
import homeCare from './shelf/home-care';
import homeInspector from './shelf/home-inspector';
import houseCleaning from './shelf/house-cleaning';
import interiorDesign from './shelf/interior-design';
import ironwork from './shelf/ironwork';
import itSupport from './shelf/it-support';
import jewelry from './shelf/jewelry';
import judaicaBooks from './shelf/judaica-books';
import junkDumpsters from './shelf/junk-dumpsters';
import landscapingSnow from './shelf/landscaping-snow';
import lighting from './shelf/lighting';
import locksmith from './shelf/locksmith';
import medicalBilling from './shelf/medical-billing';
import medicalSupplies from './shelf/medical-supplies';
import moving from './shelf/moving';
import music from './shelf/music';
import musicLessons from './shelf/music-lessons';
import medicalOffice from './shelf/medical-office';
import nurserySchool from './shelf/nursery-school';
import nursingHome from './shelf/nursing-home';
import officeCleaning from './shelf/office-cleaning';
import officeCoffee from './shelf/office-coffee';
import optical from './shelf/optical';
import painting from './shelf/painting';
import paperGoods from './shelf/paper-goods';
import partyRental from './shelf/party-rental';
import paving from './shelf/paving';
import payrollCompany from './shelf/payroll-company';
import permits from './shelf/permits';
import pestControl from './shelf/pest-control';
import pharmacy from './shelf/pharmacy';
import phoneComputerRepair from './shelf/phone-computer-repair';
import phoneStore from './shelf/phone-store';
import photographer from './shelf/photographer';
import pianoTuner from './shelf/piano-tuner';
import platters from './shelf/platters';
import pools from './shelf/pools';
import printShop from './shelf/print-shop';
import publicAdjuster from './shelf/public-adjuster';
import recruiting from './shelf/recruiting';
import roofing from './shelf/roofing';
import schoolBuses from './shelf/school-buses';
import selfStorage from './shelf/self-storage';
import sewingMachines from './shelf/sewing-machines';
import shippingAbroad from './shelf/shipping-abroad';
import shoeRepair from './shelf/shoe-repair';
import signs from './shelf/signs';
import sofer from './shelf/sofer';
import softwareCompany from './shelf/software-company';
import solar from './shelf/solar';
import sprinklers from './shelf/sprinklers';
import swimLessons from './shelf/swim-lessons';
import tailor from './shelf/tailor';
import titleCompany from './shelf/title-company';
import toolRental from './shelf/tool-rental';
import towing from './shelf/towing';
import toys from './shelf/toys';
import translatorNotary from './shelf/translator-notary';
import trees from './shelf/trees';
import trucking from './shelf/trucking';
import tutoring from './shelf/tutoring';
import upholstery from './shelf/upholstery';
import usedCars from './shelf/used-cars';
import vacationRentals from './shelf/vacation-rentals';
import videographer from './shelf/videographer';
import virtualAssistants from './shelf/virtual-assistants';
/* for whoever says no more than that: nothing in them that he didn't say */
import anyStore from './shelf/store';
import anyWholesale from './shelf/wholesale';
import anyFactory from './shelf/factory';
import anyOnline from './shelf/online';
import anyService from './shelf/service-company';
import waterDamage from './shelf/water-damage';
import webDesign from './shelf/web-design';
import windowsDoors from './shelf/windows-doors';

export const SHELF: Record<string, string> = {
  ambulette, 'appliance-repair': applianceRepair, 'art-classes': artClasses, bakery, 'balloons-booths': balloonsBooths, barber,
  bikes, blinds, 'bounce-houses': bounceHouses, 'business-loans': businessLoans, 'cameras-alarms': camerasAlarms, 'car-leasing': carLeasing,
  'car-rental': carRental, 'car-service': carService, 'car-wash': carWash, 'card-processing': cardProcessing, 'carpet-cleaning': carpetCleaning, catering,
  'childrens-clothing': childrensClothing, 'chimney-vents': chimneyVents, 'closets-cabinets': closetsCabinets, countertops, courier, 'day-camp': dayCamp,
  'day-care': dayCare, 'dog-grooming': dogGrooming, 'driving-school': drivingSchool, 'dry-cleaner': dryCleaner, embroidery, 'energy-broker': energyBroker,
  engraving, 'event-planner': eventPlanner, fences, flooring, flowers, 'food-distributor': foodDistributor,
  framing, furniture, 'garage-doors': garageDoors, 'gown-rental': gownRental, 'grant-writer': grantWriter, grocery,
  handyman, 'hardware-store': hardwareStore, 'home-care': homeCare, 'medical-office': medicalOffice, 'nursery-school': nurserySchool, 'nursing-home': nursingHome, 'home-inspector': homeInspector, 'house-cleaning': houseCleaning, 'interior-design': interiorDesign,
  'it-support': itSupport, jewelry, 'judaica-books': judaicaBooks, 'junk-dumpsters': junkDumpsters, 'landscaping-snow': landscapingSnow, lighting,
  locksmith, 'medical-billing': medicalBilling, moving, 'music-lessons': musicLessons, music, 'office-cleaning': officeCleaning,
  'office-coffee': officeCoffee, painting, 'paper-goods': paperGoods, 'party-rental': partyRental, paving, 'payroll-company': payrollCompany,
  permits, 'pest-control': pestControl, 'phone-computer-repair': phoneComputerRepair, 'phone-store': phoneStore, photographer, 'piano-tuner': pianoTuner, pools,
  'print-shop': printShop, recruiting, roofing, 'school-buses': schoolBuses, 'self-storage': selfStorage, 'sewing-machines': sewingMachines,
  'shipping-abroad': shippingAbroad, 'shoe-repair': shoeRepair, signs, sofer, solar, sprinklers,
  'swim-lessons': swimLessons, tailor, 'tool-rental': toolRental, towing, toys, 'translator-notary': translatorNotary,
  trees, trucking, tutoring, upholstery, 'used-cars': usedCars, videographer,
  'web-design': webDesign,
  bathrooms, 'home-builder': homeBuilder, kitchens, 'knife-sharpening': knifeSharpening, 'ladies-clothing': ladiesClothing, 'mens-clothing': mensClothing, 'shoe-store': shoeStore,
  store: anyStore, wholesale: anyWholesale, factory: anyFactory, online: anyOnline, 'service-company': anyService,
 
  architect, 'building-supplies': buildingSupplies, fulfillment, 'glass-mirrors': glassMirrors, ironwork, 'medical-supplies': medicalSupplies, optical, pharmacy, platters, 'title-company': titleCompany, 'vacation-rentals': vacationRentals, 'water-damage': waterDamage,
  'drywall-insulation': drywallInsulation, excavation, 'public-adjuster': publicAdjuster, 'software-company': softwareCompany, 'virtual-assistants': virtualAssistants, 'windows-doors': windowsDoors,
};
