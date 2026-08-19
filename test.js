pm.test('nama berubah', () => {
  pm.expect(pm.response.json().data.fullName).to.eql('Bagas Uji Revisi');
});