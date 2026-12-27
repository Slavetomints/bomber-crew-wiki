# frozen_string_literal: true

# Makes a page for every article and list in _data/articles.json
module Articles
  class Generator < Jekyll::Generator
    def generate(site)
      set = site.data["articles"] or return
      { "pages" => "article", "lists" => "list" }.each do |key, layout|
        set[key].each do |row|
          page = Jekyll::PageWithoutAFile.new(site, site.source, row["url"].delete_prefix("/"), "index.html")
          page.data.merge!("layout" => layout, "title" => row["title"], "section" => row["menu"], "kind" => layout, "a" => row)
          site.pages << page
        end
      end
      site.data["menus"] = set["lists"].group_by { |l| l["menu"] }.transform_values { |v| v.map { |l| [l["title"], l["url"], l["rows"].size] } }
    end
  end
end
