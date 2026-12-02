from sipan.faq import answer


def test_faq_gives_actionable_guidance_after_scam_report():
    response = answer("Me estafaron")

    assert "No envíes más pagos" in response
    assert "banco o billetera" in response
    assert "comprobantes" in response
    assert "1818" in response
