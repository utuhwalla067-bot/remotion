import re
s=open('naskah.md').read()
# scene per paragraph index (1..101); "name:Label" shows a name card
M={1:'hand',3:'handfade',4:'generations',5:'mutants',6:'galaxy',7:'title',
8:'earth',9:'terraform',10:'mars:Mars',11:'twoworlds',13:'war',14:'ruinedworlds',15:'dna',
16:'dna',17:'starman:Manusia Bintang',19:'colonies',20:'city',21:'lonely',23:'ominous',
24:'quship:Qu',26:'qu:Qu',29:'war',30:'ominous',31:'qu',33:'mutation',34:'mutants',35:'pyramids',
36:'mutants',37:'worm:Manusia Cacing',38:'titan:Titan',39:'predator:Pemangsa dan Mangsa',40:'mantelope:Mantelope',
41:'swimmer:Para Perenang',42:'lizard:Penggembala Kadal',43:'colonial:Para Koloni',44:'flyer:Para Penerbang',
45:'lopsided:Si Miring',46:'strider:Si Jangkung',47:'parasite:Para Parasit',48:'mutants',49:'ruinedworlds',50:'dawn',
51:'twoworlds',52:'spacer:Para Penghuni Angkasa',53:'ruins:Para Penghuni Reruntuhan',
54:'dawn',56:'snake:Manusia Ular',57:'killer:Bangsa Pembunuh',58:'toolbreeder:Para Pembiak Alat',59:'modular:Manusia Modular',
60:'flyer:Bangsa Bersayap',61:'lizard:Reptil Cerdas',62:'radio',64:'network',66:'empire:Kekaisaran Galaksi Kedua',67:'ominous',
68:'ruins',69:'dyingsun',70:'gravital:Gravital',73:'invasion',76:'subjects:Para Subjek',78:'gravital',80:'spacer',
81:'astero:Asteromorf',83:'ominous',84:'spacewar',85:'astero',86:'empire',87:'spacewar',88:'galaxy',89:'earth:Bumi',
90:'skull',92:'ruinedworlds',93:'lonely',95:'mantelope',97:'city',98:'dawn',99:'hand',100:'galaxy',101:'dawn'}
extra={47:[
('hedonist:Para Penikmat',"**Para Penikmat.** Tidak semua hukuman terasa seperti hukuman. Di sebuah pulau yang hangat, tanpa pemangsa dan tanpa musim dingin, ada manusia yang dibiarkan hidup dalam kenikmatan. Buah jatuh sendiri. Air selalu jernih. Mereka jarang berkembang biak, tidak pernah lapar, dan tidak pernah cemas. Kedengarannya seperti surga. Tapi tanpa masalah untuk dipecahkan, pikiran mereka tidak punya alasan untuk bangun."),
('temptor:Para Penggoda',"**Para Penggoda.** Di tempat lain, Qu membuat sesuatu yang lebih aneh. Para betinanya berubah menjadi gundukan daging raksasa yang tertanam di tanah dan tidak bisa berpindah. Para jantannya tetap kecil dan lincah, berlari ke sana kemari melayani mereka, mencari makan, dan menjaga dari bahaya. Sebuah keluarga, tapi dalam bentuk yang sulit kita kenali."),
('bonecrusher:Penghancur Tulang',"**Penghancur Tulang.** Ada pula keturunan manusia berparuh sangat kuat, pemakan bangkai yang sanggup meremukkan tulang. Baunya menyengat, kebiasaannya membuat kita meringis. Namun mereka pelan-pelan belajar berbicara, membuat desa, lalu kerajaan. Sebuah pengingat bahwa peradaban tidak selalu lahir dari makhluk yang menurut kita indah."),
('bugfacer:Pemakan Serangga',"**Pemakan Serangga.** Di dunia yang dipenuhi serangga, wajah manusia berubah menjadi alat makan yang bercabang-cabang, sementara jari mereka mengait untuk membongkar sarang. Penampilan mereka mungkin yang paling asing. Tapi di balik wajah itu, tersimpan ketekunan yang kelak akan sangat mereka butuhkan.")],
60:[
('hedonist:Satyriac',"Dari para penikmat di pulau surga lahir bangsa **Satyriac**. Mereka membangun peradaban yang gemar berpesta, menari, dan bercerita. Orang mungkin menganggap mereka tidak serius. Tapi ternyata, bangsa yang tahu cara bergembira juga bisa membangun kapal antarbintang."),
('bugfacer:Manusia Muka Serangga',"Dari Pemakan Serangga lahir bangsa yang sangat hati-hati. Sejarah mereka penuh bencana dan serbuan dari luar, sehingga mereka tumbuh menjadi masyarakat yang tertutup, waspada, dan sulit percaya. Kelak, kewaspadaan itu terbukti tidak berlebihan.")],
66:[('network',"Bayangkan betapa ganjilnya persaudaraan itu. Seekor ular yang berpikir, mengirim puisi kepada makhluk modular yang tubuhnya bisa dibongkar pasang. Bangsa bersayap bertukar ilmu kedokteran dengan para pembiak alat yang hidup di lautan. Tidak ada satu pun yang masih berwajah manusia. Tapi semuanya sedang melakukan hal yang sangat manusiawi: mencari teman di tengah gelap. Selama puluhan juta tahun, jaringan itu tumbuh. Perselisihan tentu ada, tetapi mereka berhasil menghindari perang besar, karena mereka masih ingat apa yang pernah menimpa leluhur mereka.")]}
out=[];n=0;scene='hand'
for b in s.split('\n\n'):
    if b.startswith('#'):
        m=re.match(r'## \[.*?\] (\d+)\. (.*)',b)
        if m: out.append(f'##{m[1]}|{m[2].strip()}')
        continue
    if n>0:
        scene=M.get(n,scene.split(':')[0])
        out.append(f'@{scene}\n{b.strip()}')
        for sc,t in extra.get(n,[]): out.append(f'@{sc}\n{t}')
        if n in extra: scene=extra[n][-1][0]
    n+=1
open('script.txt','w').write('\n\n'.join(out))
