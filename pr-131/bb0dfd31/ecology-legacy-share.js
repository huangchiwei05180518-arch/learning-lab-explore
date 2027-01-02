/* Old scene entrypoints share organism facts; the scene owns placement and observation notes. */
function shareLegacyEcologyCards(legacy) {
  if (typeof knowledgeCardRecords === 'undefined') return legacy;
  const records = new Map(knowledgeCardRecords.map(record => [record.id, record]));
  return Object.fromEntries(Object.entries(legacy).map(([id, local]) => {
    const record = records.get(local.cardId);
    if (!record || record.topic !== 'ecology' || record.kind !== 'organism') return [id, local];
    const card = {...local, sharedEcology: true, name: record.name, text: record.description || local.text};
    const coast = Object.hasOwn(local, 'image');
    if (record.reference) card[coast ? 'reference' : 'source'] = record.reference;
    const path = local.img || local.image;
    const photo = [record.photo, record.comparisonPhoto].find(item => item?.path === path);
    if (photo) {
      const direct = Object.hasOwn(local, 'creditUrl');
      const author = coast ? 'author' : 'credit';
      if (photo.credit && !local[author]?.includes(photo.credit)) card[author] = photo.credit;
      if (photo.source) card[coast ? 'source' : direct ? 'creditUrl' : 'photo'] = photo.source;
      if (photo.license) card.licenseUrl = photo.license;
      if (photo.licenseLabel) card[coast ? 'licenseName' : 'license'] = photo.licenseLabel;
      card.alt = photo.alt || local.alt;
    }
    return [id, card];
  }));
}
