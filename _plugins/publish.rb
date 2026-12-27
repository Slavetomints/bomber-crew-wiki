# frozen_string_literal: true

# The site's links all start at the root, and its home page is /design/.
# After a build: use that page as the front page if the local progress page is not there,
# and when the site is served from a folder, put the folder in front of every link.
Jekyll::Hooks.register :site, :post_write do |site|
  front = site.in_dest_dir("index.html")
  File.write(front, File.read(site.in_dest_dir("design/index.html"))) unless File.exist?(site.in_source_dir("index.html"))

  base = site.config["baseurl"].to_s
  next if base.empty?

  start = "/(?!/)(?!#{Regexp.escape(base.delete_prefix('/'))}/)"
  rules = {
    "html" => /(\s(?:href|src|action)=["'])#{start}/,
    "css" => /(url\(["']?)#{start}/,
    "js" => /(fetch\(["'])#{start}/,
    "json" => /(")#{start}/
  }
  rules.each do |ext, rule|
    Dir.glob(site.in_dest_dir("**/*.#{ext}")).each do |file|
      text = File.read(file)
      fixed = text.gsub(rule) { "#{$1}#{base}/" }
      File.write(file, fixed) if fixed != text
    end
  end
end
