import { createClient } from '@libsql/client';

export const db = createClient({
  url: 'libsql://sigo-db-felipedbarrios.aws-sa-east-1.turso.io',
  authToken: 'eyJhbGciOiJFZERTQSIsInR5cCI6IkpXVCJ9.eyJhIjoicnciLCJpYXQiOjE3OTM5OTk2MTMsImlkIjoiMDFhMThlYmEtNDcwMS03MjM0LTljMTItZjE1YmI4ZWZiMjk0Iiwia2lkIjoiTVRianNrYVRtcVpkRzdpS0ZXQi11empTeVVYTm5LLVctbnpDRGJCV3NtRSIsInJpZCI6IjM2MTcyNmRhLTVlNzYtNDdkYS1hOThmLTViNTcxMjBmZDg1MiJ9.RUoQ0VZH3fiDe_ufVLAkKR_jwBNipDzRZfRi2p5JqGU2_W4PpWjLUqS8cE2QygX7Rh2dGWPt2aw9rDbX0IMhBg',               // Seu token fixo do Turso
});

export const parseRows = (result) => {
  return result.rows.map((row) => {
    const item = {};
    result.columns.forEach((col, index) => {
      item[col] = row[index];
    });
    return item;
  });
};

