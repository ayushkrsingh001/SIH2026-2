/**
 * Offline Rule Engine — Local disease prediction that works without any internet.
 * 
 * Maps symptom combinations to known livestock diseases based on
 * ICAR/NDDB referenced veterinary knowledge.
 * 
 * This acts as Layer-0 (fully offline) before the AI API (Layer-1).
 */

interface DiseaseRule {
  disease: string;
  matchSymptoms: string[];         // Symptoms that must be present
  optionalSymptoms?: string[];     // Symptoms that increase confidence
  species: string[];               // Applicable livestock species
  urgency: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  desc: string;
  steps: { icon: string; title: string; text: string }[];
}

const DISEASE_RULES: DiseaseRule[] = [
  {
    disease: 'Foot and Mouth Disease (FMD)',
    matchSymptoms: ['mouth_blisters', 'drooling'],
    optionalSymptoms: ['high_fever', 'lameness', 'loss_of_appetite'],
    species: ['cow', 'buffalo', 'goat', 'sheep'],
    urgency: 'CRITICAL',
    desc: 'FMD is a highly contagious viral disease. The combination of mouth blisters and excessive drooling strongly suggests FMD. Immediate isolation is critical.',
    steps: [
      { icon: 'warning', title: 'Isolate the Animal', text: 'Immediately separate the affected animal from the rest of the herd to prevent spread.' },
      { icon: 'clean_hands', title: 'Clean Wounds', text: 'Gently wash mouth blisters and foot lesions with a mild antiseptic (potassium permanganate solution).' },
      { icon: 'medical_services', title: 'Call Veterinarian', text: 'Contact your nearest vet immediately. FMD is a notifiable disease — the vet must report it.' },
      { icon: 'vaccines', title: 'Vaccination', text: 'Vaccinate all healthy animals in the herd. FMD vaccine should be given every 6 months.' },
    ],
  },
  {
    disease: 'Lumpy Skin Disease (LSD)',
    matchSymptoms: ['skin_nodules'],
    optionalSymptoms: ['high_fever', 'loss_of_appetite', 'watery_eyes'],
    species: ['cow', 'buffalo'],
    urgency: 'HIGH',
    desc: 'Skin nodules are the hallmark of Lumpy Skin Disease, a viral disease spread by insects. Early treatment improves recovery.',
    steps: [
      { icon: 'warning', title: 'Isolate Immediately', text: 'Separate the animal. LSD spreads via flies, mosquitoes, and ticks.' },
      { icon: 'bug_report', title: 'Insect Control', text: 'Apply insect repellent and use mosquito nets around the animal shelter.' },
      { icon: 'medical_services', title: 'Seek Vet Help', text: 'Veterinarian will prescribe anti-inflammatory drugs and antibiotics for secondary infections.' },
      { icon: 'vaccines', title: 'Vaccinate Herd', text: 'Goat pox vaccine is effective for LSD prevention in cattle.' },
    ],
  },
  {
    disease: 'Haemorrhagic Septicaemia (HS)',
    matchSymptoms: ['high_fever', 'difficulty_breathing'],
    optionalSymptoms: ['swelling_throat', 'drooling', 'loss_of_appetite'],
    species: ['cow', 'buffalo'],
    urgency: 'CRITICAL',
    desc: 'HS is a rapidly fatal bacterial disease. High fever combined with breathing difficulty in cattle/buffalo is a strong indicator. Death can occur within 24 hours without treatment.',
    steps: [
      { icon: 'emergency', title: 'Emergency Vet Call', text: 'This is a veterinary emergency. Contact the nearest vet or dial the helpline immediately.' },
      { icon: 'water_drop', title: 'Keep Hydrated', text: 'Ensure the animal has access to clean water. Do not force-feed.' },
      { icon: 'warning', title: 'Do Not Move', text: 'Keep the animal calm and stationary. Physical exertion can worsen the condition.' },
      { icon: 'vaccines', title: 'Preventive Vaccination', text: 'HS vaccine should be given before monsoon season every year.' },
    ],
  },
  {
    disease: 'Mastitis',
    matchSymptoms: ['swollen_udder'],
    optionalSymptoms: ['high_fever', 'loss_of_appetite', 'reduced_milk'],
    species: ['cow', 'buffalo', 'goat'],
    urgency: 'HIGH',
    desc: 'Swollen, painful udder with changes in milk (watery, bloody, or clotted) indicates mastitis — an infection of the mammary gland.',
    steps: [
      { icon: 'clean_hands', title: 'Milk Frequently', text: 'Milk the affected quarter every 2-3 hours to flush out bacteria. Discard the milk.' },
      { icon: 'clean_hands', title: 'Warm Compress', text: 'Apply warm water compresses to the swollen udder to reduce pain and inflammation.' },
      { icon: 'medical_services', title: 'Antibiotics Required', text: 'Contact a vet for intramammary antibiotic treatment. Do not self-medicate.' },
      { icon: 'soap', title: 'Hygiene', text: 'Clean the udder and milking equipment thoroughly before and after each milking.' },
    ],
  },
  {
    disease: 'Bloat (Tympany)',
    matchSymptoms: ['bloated_stomach'],
    optionalSymptoms: ['difficulty_breathing', 'loss_of_appetite', 'restlessness'],
    species: ['cow', 'buffalo', 'goat', 'sheep'],
    urgency: 'CRITICAL',
    desc: 'A visibly distended left abdomen indicates bloat, caused by gas accumulation in the rumen. Can be fatal within hours if not treated.',
    steps: [
      { icon: 'emergency', title: 'Act Fast', text: 'Bloat can kill within 1-2 hours. This is an emergency.' },
      { icon: 'directions_walk', title: 'Walk the Animal', text: 'Make the animal walk gently. This can help expel gas naturally.' },
      { icon: 'local_drink', title: 'Give Oil', text: 'Drench with 200-300 ml of vegetable/mustard oil mixed with warm water to break the gas foam.' },
      { icon: 'medical_services', title: 'Call Vet', text: 'If bloat does not reduce in 15-20 minutes, a vet may need to use a trocar or stomach tube.' },
    ],
  },
  {
    disease: 'Tick Fever (Babesiosis / Theileriosis)',
    matchSymptoms: ['high_fever', 'dark_urine'],
    optionalSymptoms: ['loss_of_appetite', 'weakness', 'pale_gums'],
    species: ['cow', 'buffalo'],
    urgency: 'HIGH',
    desc: 'High fever combined with dark/red-brown urine in cattle suggests tick-borne blood parasite infection (Babesiosis or Theileriosis).',
    steps: [
      { icon: 'bug_report', title: 'Remove Ticks', text: 'Carefully remove all visible ticks from the animal using tweezers. Apply tick spray.' },
      { icon: 'water_drop', title: 'Keep Hydrated', text: 'Provide plenty of clean water. The animal may be severely dehydrated.' },
      { icon: 'medical_services', title: 'Vet Treatment', text: 'Vet will administer Diminazene or Buparvaquone injection. Blood transfusion may be needed in severe cases.' },
      { icon: 'calendar_month', title: 'Regular Deworming', text: 'Maintain a regular tick control and deworming schedule as prevention.' },
    ],
  },
  {
    disease: 'Enterotoxaemia (Pulpy Kidney)',
    matchSymptoms: ['sudden_death'],
    optionalSymptoms: ['diarrhea', 'bloated_stomach', 'convulsions'],
    species: ['goat', 'sheep'],
    urgency: 'CRITICAL',
    desc: 'Sudden death in goats/sheep, especially well-fed young animals, is characteristic of Enterotoxaemia caused by Clostridium bacteria.',
    steps: [
      { icon: 'warning', title: 'Check the Herd', text: 'If one animal died suddenly, immediately check all other animals in the flock.' },
      { icon: 'vaccines', title: 'Emergency Vaccination', text: 'Vaccinate all remaining animals with Enterotoxaemia vaccine immediately.' },
      { icon: 'restaurant', title: 'Reduce Feed', text: 'Temporarily reduce grain/concentrate feeding. Sudden diet changes trigger this disease.' },
      { icon: 'medical_services', title: 'Consult Vet', text: 'Vet may prescribe Penicillin and antitoxin for animals showing early symptoms.' },
    ],
  },
  {
    disease: 'Newcastle Disease (Ranikhet)',
    matchSymptoms: ['difficulty_breathing'],
    optionalSymptoms: ['diarrhea', 'twisted_neck', 'loss_of_appetite'],
    species: ['poultry'],
    urgency: 'CRITICAL',
    desc: 'Respiratory distress in poultry, especially with greenish diarrhea and twisted neck, indicates Newcastle Disease — a devastating viral infection.',
    steps: [
      { icon: 'warning', title: 'Quarantine', text: 'Isolate all sick birds immediately. Newcastle is extremely contagious.' },
      { icon: 'vaccines', title: 'Vaccinate Healthy Birds', text: 'Administer Lasota or F1 vaccine to all healthy birds in the flock via drinking water.' },
      { icon: 'delete', title: 'Dispose of Dead Birds', text: 'Burn or deeply bury dead birds. Do not throw them in open areas.' },
      { icon: 'medical_services', title: 'Report to Authorities', text: 'Newcastle Disease is notifiable. Report to the local veterinary authority.' },
    ],
  },
];


/**
 * Run the local rule engine to predict a disease from symptoms.
 * Returns null if no confident match is found (should fallback to AI).
 */
export function predictDiseaseOffline(
  species: string,
  selectedSymptomIds: string[]
): { disease: string; match: number; urgency: string; desc: string; steps: any[]; isOffline: boolean } | null {
  if (selectedSymptomIds.length === 0) return null;

  let bestMatch: (typeof DISEASE_RULES)[0] | null = null;
  let bestScore = 0;

  for (const rule of DISEASE_RULES) {
    // Check if species matches
    if (!rule.species.includes(species)) continue;

    // Count how many required symptoms match
    const requiredMatches = rule.matchSymptoms.filter(s => selectedSymptomIds.includes(s)).length;
    const requiredTotal = rule.matchSymptoms.length;

    // Must match at least ALL required symptoms to be considered
    if (requiredMatches < requiredTotal) continue;

    // Count optional symptom matches for confidence boost
    const optionalMatches = (rule.optionalSymptoms || []).filter(s => selectedSymptomIds.includes(s)).length;
    const optionalTotal = (rule.optionalSymptoms || []).length;

    // Calculate score: 70% weight for required, 30% for optional
    const requiredScore = (requiredMatches / requiredTotal) * 70;
    const optionalScore = optionalTotal > 0 ? (optionalMatches / optionalTotal) * 30 : 15; // Base 15 if no optionals defined
    const totalScore = requiredScore + optionalScore;

    if (totalScore > bestScore) {
      bestScore = totalScore;
      bestMatch = rule;
    }
  }

  if (bestMatch && bestScore >= 60) {
    return {
      disease: bestMatch.disease,
      match: Math.round(bestScore),
      urgency: bestMatch.urgency,
      desc: bestMatch.desc,
      steps: bestMatch.steps,
      isOffline: true,
    };
  }

  return null;
}
