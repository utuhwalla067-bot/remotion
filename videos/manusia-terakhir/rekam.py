"""New lines for the revision, two requests (GKEY in the environment). Every line sits in its own paragraph, with the sentence before or after it for the tone."""
import os,sys
from narrate import tts,sections
b=dict(x for s in sections() for x in s['blocks'])
L={'seg/baru1.wav':'\n\n'.join(b[n] for n in ('malam','makhlukterakhir','renung','lambai'))+'\n\n'+b['rusak'].split(' Lalu suatu')[0],
 'seg/baru2.wav':'\n\n'.join(['Ia mengambilnya dari gudang, sebelum debu sempat menyentuhnya. Semua biji lain di gudang itu sudah mati. Hanya ini yang tersisa.',
 'Ia terlambat naik, jadi ia terlambat menua. Kapalnya kandas di sisi lain dunia, jadi kalian tidak pernah bisa bertemu.',
 'Terlalu rapi untuk sebuah kebetulan. Kamu menatap langit, dan menanyakan pertanyaan yang paling tua. Apakah kita sendirian?',
 'Tidak ada siapa-siapa. Debu seperti itu juga pernah turun di sini. Penghuninya sudah punah sembilan ratus tahun.',
 'Ia memberikan panasnya sedikit demi sedikit, supaya kamu tetap hangat. Dan baterai setua itu tidak bisa diisi lagi.',
 'Bintang yang paling hemat, yang bisa menyala sampai triliunan tahun. Di seluruh semesta yang tua itu, yang masih bernapas hanya kamu.',
 'Ada batu, ada hujan, ada langit jingga. Cahaya bintang memecah uap airnya sedikit demi sedikit, jadi udaranya bisa kamu hirup. Tetapi tidak ada rumput. Tidak ada ikan.',
 'Hari keseratus, tidak ada apa-apa. Tanah itu belum pernah menumbuhkan apa pun. Hari keempat ratus dua belas, kamu berlutut.',
 'Makhluk terakhir di semesta itu sudah tidak ada. Tetapi di air yang hangat itu, sesuatu yang sangat kecil membelah diri.'])}
p=sys.argv[1]
if not os.path.exists(p): tts(L[p],p)
print(p,os.path.getsize(p)/48000,'s')
