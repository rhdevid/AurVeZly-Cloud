import type { Metadata } from 'next';
import LegalPage, { type LegalContent } from '@/components/LegalPage';

export const metadata: Metadata = {
  title: 'Syarat & Ketentuan',
  description:
    'Ketentuan penggunaan layanan cloud, hosting, server game, dan akses model AI di AurVeZly Cloud.',
};

const content: LegalContent = {
  title: 'Syarat & Ketentuan',
  summary: 'Aturan penggunaan layanan cloud, hosting, server game, dan akses model AI di AurVeZly Cloud.',
  sections: [
    {
      id: 'definitions',
      title: '1. Definisi',
      body: (
        <>
          <p>
            <strong>AurVeZly Cloud</strong> (&ldquo;kami&rdquo;, &ldquo;platform&rdquo;) adalah penyedia layanan
            komputasi awan dan digital yang mencakup Virtual Private Server (VPS), Virtual Dedicated Server (VDS),
            shared hosting, server Minecraft, serta akses model AI melalui API gateway.
          </p>
          <p>
            <strong>Pengguna</strong> adalah setiap orang atau badan usaha yang mendaftar, membayar, atau menggunakan
            layanan. <strong>Akun</strong> adalah identitas akses yang dibuat pengguna pada platform.{' '}
            <strong>Layanan</strong> adalah seluruh produk berbayar maupun gratis yang disediakan platform.
          </p>
        </>
      ),
    },
    {
      id: 'acceptance',
      title: '2. Penerimaan Ketentuan',
      body: (
        <>
          <p>
            Dengan mendaftar, melakukan pembayaran, atau menggunakan layanan, pengguna menyatakan telah membaca,
            memahami, dan menyetujui seluruh isi Syarat &amp; Ketentuan ini beserta Kebijakan Privasi dan Kebijakan
            Refund yang menjadi satu kesatuan.
          </p>
          <p>
            Pengguna wajib berusia minimal 18 tahun atau memiliki izin sah dari orang tua/wali. Apabila pengguna
            bertindak atas nama badan usaha, pengguna menyatakan berwenang mengikat badan usaha tersebut.
          </p>
        </>
      ),
    },
    {
      id: 'usage',
      title: '3. Ketentuan Penggunaan Layanan',
      body: (
        <>
          <p>Pengguna bertanggung jawab penuh atas seluruh aktivitas yang terjadi pada akun dan layanannya.</p>
          <ul>
            <li>Data akses (kata sandi, kunci SSH, API key) bersifat rahasia dan tidak boleh dibagikan.</li>
            <li>Pengguna wajib menjaga konfigurasi keamanan server, termasuk pembaruan perangkat lunak.</li>
            <li>Pengguna wajib mematuhi hukum yang berlaku di Republik Indonesia dan yurisdiksi terkait.</li>
            <li>Pengguna wajib menggunakan sumber daya sesuai batas paket yang dipesan.</li>
            <li>Pengguna wajib melaporkan dugaan penyalahgunaan akun kepada kami melalui kontak resmi.</li>
          </ul>
        </>
      ),
    },
    {
      id: 'prohibited',
      title: '4. Aktivitas yang Dilarang',
      body: (
        <>
          <p>
            Kami berhak menangguhkan atau menghentikan layanan tanpa pemberitahuan sebelumnya apabila ditemukan
            aktivitas berikut:
          </p>
          <ul>
            <li>
              <strong>Serangan siber:</strong> Distributed Denial of Service (DDoS), port scanning massal, brute
              force, atau eksploitasi terhadap sistem pihak lain.
            </li>
            <li>
              <strong>Phishing dan penipuan:</strong> pembuatan situs atau email palsu untuk mencuri data, termasuk
              skema investasi dan penipuan berkedok layanan keuangan.
            </li>
            <li>
              <strong>Penambangan kripto tanpa izin:</strong> mining koin pada paket yang tidak ditujukan untuk itu,
              atau mining yang membebani sumber daya secara berlebihan.
            </li>
            <li>
              <strong>Konten ilegal:</strong> materi pornografi anak, perjudian tanpa izin, konten kekerasan,
              penyebaran malware, serta pelanggaran hak cipta.
            </li>
            <li>
              <strong>Penyalahgunaan API:</strong> penggunaan API key untuk spam, scraping agresif, pembuatan konten
              menyesatkan, atau upaya melewati batas kuota dan mekanisme keamanan.
            </li>
            <li>
              <strong>Spam dan mailing massal:</strong> pengiriman email atau pesan massal tanpa persetujuan penerima.
            </li>
            <li>
              <strong>Pelanggaran hukum lain:</strong> aktivitas apa pun yang melanggar peraturan perundang-undangan
              yang berlaku.
            </li>
          </ul>
          <p>
            Pelanggaran dapat mengakibatkan penangguhan segera, penghapusan data, dan/atau pelaporan kepada otoritas
            yang berwenang, tanpa kewajiban pengembalian dana.
          </p>
        </>
      ),
    },
    {
      id: 'payment',
      title: '5. Pembayaran dan Perpanjangan',
      body: (
        <>
          <p>
            Seluruh pembayaran diproses melalui payment gateway resmi (Midtrans) yang mendukung QRIS, e-wallet, dan
            Virtual Account. Kami tidak menerima pembayaran di luar kanal resmi yang tercantum pada platform.
          </p>
          <ul>
            <li>Harga yang tercantum dalam Rupiah dan dapat berubah dengan pemberitahuan sebelumnya.</li>
            <li>Layanan aktif setelah pembayaran terkonfirmasi oleh payment gateway.</li>
            <li>
              Perpanjangan dapat dilakukan secara manual melalui dashboard. Apabila fitur perpanjangan otomatis
              diaktifkan, pengguna menyetujui penagihan berkala sesuai siklus yang dipilih.
            </li>
            <li>Invoice diterbitkan secara elektronik dan tersedia pada dashboard akun.</li>
          </ul>
        </>
      ),
    },
    {
      id: 'suspension',
      title: '6. Penangguhan dan Penghentian Layanan',
      body: (
        <>
          <p>Layanan dapat ditangguhkan apabila terjadi salah satu kondisi berikut:</p>
          <ul>
            <li>Pembayaran melewati jatuh tempo yang tertera pada invoice.</li>
            <li>Terdapat indikasi pelanggaran Syarat &amp; Ketentuan atau laporan penyalahgunaan yang valid.</li>
            <li>Terjadi tunggakan biaya dari siklus penagihan sebelumnya.</li>
          </ul>
          <p>
            Pada penangguhan karena keterlambatan pembayaran, data pengguna disimpan untuk masa tenggang terbatas.
            Setelah masa tenggang berakhir tanpa penyelesaian pembayaran, layanan dan datanya dapat dihapus secara
            permanen. Kami tidak bertanggung jawab atas kehilangan data akibat penghapusan tersebut.
          </p>
          <p>
            Pengguna dapat menghentikan layanan kapan saja melalui dashboard. Penghentian tidak membatalkan kewajiban
            pembayaran atas periode yang telah berjalan.
          </p>
        </>
      ),
    },
    {
      id: 'sla',
      title: '7. Tingkat Layanan dan Pemeliharaan',
      body: (
        <>
          <p>
            Kami menargetkan ketersediaan layanan (uptime) sebesar 99,9% per bulan, dihitung di luar pemeliharaan
            terjadwal. Target ini merupakan komitmen usaha terbaik (best effort) dan bukan jaminan tanpa pengecualian.
          </p>
          <ul>
            <li>Pemeliharaan terjadwal diinformasikan melalui dashboard atau email sebelum pelaksanaan.</li>
            <li>
              Pemeliharaan darurat dapat dilakukan tanpa pemberitahuan awal untuk mencegah gangguan yang lebih luas.
            </li>
            <li>
              Gangguan yang disebabkan oleh konfigurasi pengguna, jaringan pihak ketiga, atau force majeure tidak
              dihitung sebagai pelanggaran SLA.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: 'liability',
      title: '8. Batasan Tanggung Jawab',
      body: (
        <>
          <p>
            Layanan disediakan &ldquo;sebagaimana adanya&rdquo;. Sejauh diizinkan hukum, tanggung jawab kami atas
            kerugian apa pun dibatasi maksimal sebesar nilai pembayaran layanan terkait dalam satu siklus penagihan
            terakhir.
          </p>
          <p>
            Kami tidak bertanggung jawab atas kehilangan keuntungan, kehilangan data akibat kelalaian pengguna,
            gangguan layanan pihak ketiga, maupun kerugian tidak langsung lainnya. Pengguna bertanggung jawab
            menyimpan cadangan (backup) data secara mandiri.
          </p>
        </>
      ),
    },
    {
      id: 'intellectual-property',
      title: '9. Kekayaan Intelektual',
      body: (
        <p>
          Seluruh merek, logo, kode, dan materi platform merupakan milik AurVeZly Cloud atau pemberi lisensinya.
          Pengguna tidak diperkenankan menyalin, menjual ulang, atau mendistribusikan materi tersebut tanpa izin
          tertulis. Konten yang diunggah pengguna tetap menjadi milik pengguna, dengan lisensi terbatas kepada kami
          sebatas diperlukan untuk mengoperasikan layanan.
        </p>
      ),
    },
    {
      id: 'changes',
      title: '10. Perubahan Ketentuan',
      body: (
        <p>
          Kami dapat memperbarui Syarat &amp; Ketentuan ini dari waktu ke waktu. Perubahan material diinformasikan
          melalui email terdaftar atau pemberitahuan pada dashboard. Penggunaan layanan setelah tanggal berlaku
          perubahan dianggap sebagai persetujuan atas ketentuan yang diperbarui.
        </p>
      ),
    },
    {
      id: 'governing-law',
      title: '11. Hukum yang Berlaku',
      body: (
        <p>
          Ketentuan ini diatur oleh hukum Republik Indonesia. Perselisihan diselesaikan terlebih dahulu secara
          musyawarah; apabila tidak tercapai kesepakatan, para pihak sepakat menyelesaikannya melalui pengadilan yang
          berwenang di Indonesia.
        </p>
      ),
    },
  ],
};

export default function TermsPage() {
  return <LegalPage content={content} updated="November 2026" />;
}
