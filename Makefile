# Builds the three CVs with LuaLaTeX. Content: cv-content.tex. Design: cv.sty.
#   make            -> build all three PDFs
#   make view       -> build, then open the full CV
#   make logo       -> redraw assets/logo (needs Python with fontTools, and rsvg-convert)
#   make clean      -> remove intermediate files (aux, log, etc.)
#   make distclean  -> remove intermediate files and the three PDFs

FULL = Shuvam_Banerji_Seal_CV.pdf
CVS = $(FULL) Shuvam_Banerji_Seal_CV_3page.pdf Shuvam_Banerji_Seal_CV_2page.pdf
LATEX = lualatex -interaction=nonstopmode -halt-on-error -file-line-error

all: $(CVS)

# Two passes: the second settles the page count in the footer and the PDF outline.
$(CVS): %.pdf: %.tex cv-content.tex cv.sty assets/logo/sbs-mark.pdf
	@$(LATEX) $< >/dev/null && $(LATEX) $< >/dev/null \
		|| { echo "$< failed; see $*.log"; grep -m1 -A3 ':[0-9]*: ' $*.log; exit 1; }
	@echo "Built $@"

# Open the full CV (Linux xdg-open by default)
view: $(FULL)
	@if command -v xdg-open >/dev/null 2>&1; then xdg-open $(FULL) >/dev/null 2>&1 & \
	else echo "Please open $(FULL) with your PDF viewer (xdg-open not found)"; fi

logo:
	python3 assets/logo/make_logo.py

# Remove LaTeX intermediate files but keep the PDFs
clean:
	rm -f *.aux *.log *.out *.toc *.lof *.lot *.fls *.fdb_latexmk *.synctex* *.bcf *.run.xml *.blg *.bbl

# Remove everything that make builds
distclean: clean
	rm -f $(CVS)

.PHONY: all view logo clean distclean
