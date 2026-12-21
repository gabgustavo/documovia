CREATE VIRTUAL TABLE `document_search` USING fts5(
  `title`,
  `body`,
  tokenize = 'unicode61 remove_diacritics 2'
);