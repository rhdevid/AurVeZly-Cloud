import type { Metadata } from 'next';
import LegalPage, { type LegalContent } from '@/components/LegalPage';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'How AurVeZly Cloud collects, uses, and protects personal data of cloud and AI service users.',
};

/** English copy of the Privacy Policy. */
const content: LegalContent = {
  title: 'Kebijakan Privasi',
  summary: 'Data apa yang kami kumpulkan, bagaimana kami menggunakannya, dan hak pengguna atas data pribadinya.',
  sections: [
    {
      id: 'introduction',
      title: '1. Pendahuluan',
      body: (
        <>
          <p>
            Kebijakan Privasi ini menjelaskan bagaimana AurVeZly Cloud mengumpulkan, menggunakan, menyimpan, dan
            melindungi data pribadi pengguna. Kebijakan ini berlaku untuk situs, dashboard akun, dan seluruh layanan
            yang kami sediakan.
          </p>
          <p>
            Dengan menggunakan layanan, pengguna menyetujui praktik pengelolaan data sebagaimana dijelaskan pada
            halaman ini.
          </p>
        </>
      ),
    },
    {
      id: 'data-collected',
      title: '2. Data yang Kami Kumpulkan',
      body: (
        <>
          <p>Kami hanya mengumpulkan data yang diperlukan untuk menyediakan layanan:</p>
          <ul>
            <li>
              <strong>Data identitas:</strong> nama lengkap dan alamat email yang didaftarkan pada akun.
            </li>
            <li>
              <strong>Data transaksi:</strong> riwayat pembelian, ID invoice, nominal, metode pembayaran, dan status
              pembayaran.
            </li>
            <li>
              <strong>Log teknis dasar:</strong> alamat IP, jenis perangkat dan peramban, waktu akses, serta catatan
              kesalahan sistem yang digunakan untuk keamanan dan pemecahan masalah.
            </li>
            <li>
              <strong>Data dukungan:</strong> isi komunikasi yang dikirim pengguna ke tim dukungan.
            </li>
          </ul>
          <p>
            Kami <strong>tidak</strong> mengumpulkan data sensitif seperti nomor kartu, PIN, atau kode OTP perbankan.
          </p>
        </>
      ),
    },
    {
      id: 'usage',
      title: '3. Penggunaan Data',
      body: (
        <>
          <p>Data yang dikumpulkan digunakan untuk tujuan berikut:</p>
          <ul>
            <li>Aktivasi, pengelolaan, dan perpanjangan layanan yang dipesan.</li>
            <li>Pemrosesan pembayaran dan penerbitan invoice.</li>
            <li>Dukungan teknis dan penanganan keluhan pengguna.</li>
            <li>Pencegahan penyalahgunaan, penipuan, dan pelanggaran keamanan.</li>
            <li>Pemenuhan kewajiban hukum dan permintaan otoritas yang berwenang.</li>
            <li>Peningkatan kualitas layanan melalui analisis agregat yang tidak mengidentifikasi individu.</li>
          </ul>
          <p>Kami tidak menjual data pribadi pengguna kepada pihak ketiga.</p>
        </>
      ),
    },
    {
      id: 'security',
      title: '4. Keamanan Data',
      body: (
        <>
          <p>
            Kami menerapkan langkah teknis dan organisasi yang wajar untuk melindungi data, antara lain enkripsi
            koneksi HTTPS, penyimpanan kata sandi dalam bentuk hash (Argon2id), pembatasan akses internal, serta
            pencatatan aktivitas sistem.
          </p>
          <p>
            Meskipun demikian, tidak ada metode transmisi atau penyimpanan data yang sepenuhnya bebas risiko. Pengguna
            juga bertanggung jawab menjaga kerahasiaan kata sandi dan kunci akses miliknya.
          </p>
        </>
      ),
    },
    {
      id: 'third-parties',
      title: '5. Integrasi Pihak Ketiga',
      body: (
        <>
          <p>
            Data pembayaran diproses secara aman oleh <strong>Midtrans</strong> sebagai payment gateway resmi yang
            mendukung QRIS, e-wallet, dan Virtual Account. Kami <strong>tidak menyimpan</strong> data kartu, PIN, atau
            kredensial perbankan pengguna pada sistem kami.
          </p>
          <p>Selain itu, kami dapat menggunakan penyedia layanan pihak ketiga untuk:</p>
          <ul>
            <li>Infrastruktur server dan penyimpanan data.</li>
            <li>Pengiriman email transaksional (invoice, notifikasi, dan pemulihan akun).</li>
            <li>Penyedia model AI yang diakses melalui API gateway kami.</li>
          </ul>
          <p>
            Pihak ketiga tersebut hanya menerima data yang diperlukan untuk menjalankan fungsinya dan terikat pada
            kewajiban kerahasiaan sesuai ketentuan masing-masing.
          </p>
        </>
      ),
    },
    {
      id: 'retention',
      title: '6. Masa Penyimpanan Data',
      body: (
        <p>
          Data akun disimpan selama akun aktif. Setelah akun dihapus, data dapat disimpan untuk jangka waktu terbatas
          guna memenuhi kewajiban hukum, penyelesaian sengketa, dan pencegahan penipuan. Setelah periode tersebut
          berakhir, data dihapus atau dianonimkan.
        </p>
      ),
    },
    {
      id: 'user-rights',
      title: '7. Hak Pengguna',
      body: (
        <>
          <p>Pengguna berhak untuk:</p>
          <ul>
            <li>Meminta salinan data pribadi yang kami simpan.</li>
            <li>Meminta pembaruan atau koreksi atas data yang tidak akurat.</li>
            <li>Meminta penghapusan data pribadi dan penutupan akun.</li>
            <li>Menarik persetujuan atas penggunaan data untuk tujuan tertentu.</li>
          </ul>
          <p>
            Permintaan dapat dikirim ke <a href="mailto:rhdevofficial29@gmail.com">rhdevofficial29@gmail.com</a>{' '}
            dengan subjek <strong>&ldquo;Permintaan Data Pribadi&rdquo;</strong>. Kami akan memverifikasi identitas
            pemohon sebelum memproses permintaan, dan menanggapi dalam 7 hari kerja.
          </p>
          <p>
            Penghapusan data dapat dibatasi apabila terdapat kewajiban hukum yang mengharuskan kami menyimpan catatan
            transaksi tertentu.
          </p>
        </>
      ),
    },
    {
      id: 'cookies',
      title: '8. Cookie dan Teknologi Serupa',
      body: (
        <p>
          Kami menggunakan cookie yang diperlukan untuk menjaga sesi login dan keamanan akun. Cookie analitik, apabila
          digunakan, hanya bertujuan memahami penggunaan situs secara agregat dan tidak mengidentifikasi individu.
          Pengguna dapat mengatur preferensi cookie melalui pengaturan peramban, namun menonaktifkan cookie esensial
          dapat mengganggu fungsi login.
        </p>
      ),
    },
    {
      id: 'children',
      title: '9. Privasi Anak',
      body: (
        <p>
          Layanan ini tidak ditujukan untuk anak di bawah 18 tahun tanpa pengawasan orang tua atau wali. Apabila kami
          mengetahui adanya data anak yang dikumpulkan tanpa persetujuan yang sah, data tersebut akan dihapus.
        </p>
      ),
    },
    {
      id: 'changes',
      title: '10. Perubahan Kebijakan Privasi',
      body: (
        <p>
          Kebijakan ini dapat diperbarui untuk mencerminkan perubahan layanan atau ketentuan hukum. Perubahan material
          diinformasikan melalui email terdaftar atau pemberitahuan pada dashboard. Tanggal pembaruan terakhir selalu
          tercantum di bagian atas halaman ini.
        </p>
      ),
    },
  ],
};

export default function PrivacyPolicyPage() {
  return <LegalPage content={content} updated="November 2026" />;
}
